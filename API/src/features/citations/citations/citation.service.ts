/**
 * Author: Caleb Overmyer
 * Filename: citation.service.ts
 * Created: 2026-11-29
 */

import { PoolConnection } from "mysql";

import { transaction } from "../../../services/mysql.connector";
import * as barcodeService from "../../../services/barcode.service";

import * as citationDAO from "./citation.dao";
import * as citationOffenseDAO from "../citation-offenses/citation-offense.dao";
import * as citationOffenseService from "../citation-offenses/citation-offense.service";
import * as citationCommentService from "../citation-comments/citation-comment.service";

import {
    CitationDetailRow,
    CitationResponse,
    CitationTableRecord,
    CitationSearchRow,
    CreateCitationRequest,
    UpdateCitationRequest,
    CitationSearchFilters,
    CitationPaginationRequest,
    PaginatedCitationTableResponse
} from "./citation.model";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

import lookupService from "../../lookups/lookup.service";

/**
 * Builds the simplified citation record used by citation search.
 */
const buildCitationTableRecord = async (
    citation: CitationSearchRow
): Promise<CitationTableRecord> => {

    const citationStatus = lookupService.getCitationStatusCode(
        citation.citation_status_code
    );

    if (!citationStatus) {
        throw new AppError(
            `Citation status code ${citation.citation_status_code} was not found.`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    const citationOffenses =
        await citationOffenseDAO.getCitationOffensesByCitationId(
            citation.citation_id
        );

    const offenses = citationOffenses.map((citationOffense) => {

        const offenseCode = lookupService.getCitationOffenseCode(
            citationOffense.offense_code_id
        );

        if (!offenseCode) {
            throw new AppError(
                `Offense code with ID ${citationOffense.offense_code_id} was not found.`,
                HTTP_STATUS.INTERNAL_SERVER_ERROR
            );
        }

        return {
            offense_code_id: citationOffense.offense_code_id,
            offense_code: offenseCode.offense_code,
            offense_name: offenseCode.offense_name,
            charge: Number(offenseCode.charge)
        };
    });

    const total_charge = offenses.reduce(
        (total, offense) => total + offense.charge,
        0
    );

    return {
        citation_id: citation.citation_id,
        barcode: citation.barcode,

        user: {
            first_name: citation.first_name ?? "",
            last_name: citation.last_name ?? ""
        },

        vehicle: {
            make: citation.make,
            state: citation.state,
            plate_number: citation.plate_number
        },

        citation_status: citationStatus,
        total_charge,
        offenses
    };
};

/**
 * Creates a citation, its associated offenses, and its comments.
 *
 * If a connection is supplied, the operation participates in the
 * existing transaction. Otherwise, a new transaction is created.
 *
 * The barcode is generated internally and is never supplied by the
 * frontend.
 *
 * Private comments are excluded unless explicitly requested by
 * an authorized caller.
 */
export const createCitation = async (
    request: CreateCitationRequest,
    connection?: PoolConnection,
    includePrivateComments = false
): Promise<CitationResponse> => {

    if (connection) {
        return createCitationInternal(
            request,
            connection,
            includePrivateComments
        );
    }

    try {
        return await transaction(async (transactionConnection) => {

            return createCitationInternal(
                request,
                transactionConnection,
                includePrivateComments
            );
        });

    } catch (error) {
        console.error(
            "[citation.service][createCitation] Transaction failed:",
            error instanceof Error ? error.message : error
        );

        throw error;
    }
};

/**
 * Performs citation creation using an existing database connection.
 *
 * Transaction management belongs to the calling method.
 */
const createCitationInternal = async (
    request: CreateCitationRequest,
    connection: PoolConnection,
    includePrivateComments = false
): Promise<CitationResponse> => {

    const {
        offense_code_ids,
        comments = []
    } = request;

    // Generate a sequential citation barcode.
    const barcode = await barcodeService.generateBarcode("CIT");

    // Insert the citation using the internally generated barcode.
    const citationResult = await citationDAO.createCitation(
        {
            ...request,
            barcode
        },
        connection
    );

    const citationId = citationResult.insertId;

    if (!citationId) {
        throw new AppError(
            "Failed to create citation",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    // Create citation-offense relationships.
    for (const offenseCodeId of offense_code_ids) {

        await citationOffenseDAO.createCitationOffense(
            {
                citation_id: citationId,
                offense_code_id: offenseCodeId
            },
            connection
        );
    }

    // Create citation comments.
    for (const comment of comments) {

        await citationCommentService.createCitationComment(
            {
                citation_id: citationId,
                is_public: comment.is_public,
                message: comment.message
            },
            connection
        );
    }

    const createdCitation = await citationDAO.getCitationById(
        citationId,
        connection
    );

    if (createdCitation.length === 0) {
        throw new AppError(
            "Failed to retrieve created citation",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return buildCitationResponse(
        createdCitation[0],
        connection,
        includePrivateComments
    );
};

/**
 * Builds a complete citation response.
 *
 * Private comments are excluded unless explicitly authorized.
 */
const buildCitationResponse = async (
    citation: CitationDetailRow,
    connection?: PoolConnection,
    includePrivateComments = false
): Promise<CitationResponse> => {

    const {
        first_name,
        last_name,
        make,
        state,
        plate_number,
        ...citationData
    } = citation;

    // Retrieve citation-offense relationships.
    const citationOffenses =
        await citationOffenseDAO.getCitationOffensesByCitationId(
            citation.citation_id,
            connection
        );

    // Resolve offense relationships.
    const offenses = citationOffenses.map((citationOffense) => {

        const offenseCode = lookupService.getCitationOffenseCode(
            citationOffense.offense_code_id
        );

        if (!offenseCode) {
            throw new AppError(
                `Offense code with ID ${citationOffense.offense_code_id} was not found in the lookup service.`,
                HTTP_STATUS.INTERNAL_SERVER_ERROR
            );
        }

        return {
            offense_id: citationOffense.offense_id,
            ...offenseCode
        };
    });

    // Calculate total citation charge.
    const total_charge = offenses.reduce(
        (total, offense) => total + Number(offense.charge),
        0
    );

    // Determine whether any associated offense is appealable.
    const isAppealable = offenses.some(
        (offense) => offense.appealable
    );

    // Resolve appeal status.
    let appeal_status: string;

    if (citation.appeal_id != null) {

        if (citation.appeal_status_code != null) {

            appeal_status =
                lookupService.getAppealStatusCode(
                    citation.appeal_status_code
                ) ?? "Unknown Appeal Status";

        } else {
            appeal_status = "Appeal Pending";
        }

    } else if (isAppealable) {

        appeal_status = "No Appeal";

    } else {

        appeal_status = "Unappealable";
    }

    // Resolve citation status.
    const citation_status = lookupService.getCitationStatusCode(
        citation.citation_status_code
    );

    if (!citation_status) {
        throw new AppError(
            `Citation status code ${citation.citation_status_code} was not found in the lookup service.`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    // Resolve the vehicle's state name and abbreviation.
    const stateId = state
        ? lookupService.getStateIdByCode(state)
        : undefined;

    const stateCode = stateId !== undefined
        ? lookupService.getStateCode(stateId)
        : undefined;

    if (!stateCode || stateCode.length < 2) {
        throw new AppError(
            `Unable to resolve vehicle state: ${state ?? "Unknown"}`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    // Retrieve all comments.
    const allComments =
        await citationCommentService.getCitationCommentsByCitationId(
            citation.citation_id,
            connection
        );

    // Include private comments only when explicitly authorized.
    const comments = includePrivateComments
        ? allComments
        : allComments.filter((comment) => comment.is_public);

    return {
        ...citationData,

        user: {
            first_name: first_name ?? "",
            last_name: last_name ?? ""
        },

        vehicle: {
            make: make ?? "",
            state_name: stateCode[0],
            state_abbreviation: stateCode[1],
            plate_number
        },

        offenses,
        total_charge,
        appeal_status,
        citation_status,
        comments
    };
};

/**
 * Retrieves all citations.
 *
 * Private comments are excluded by default.
 */
export const getAllCitations = async (
    includePrivateComments = false
): Promise<CitationResponse[]> => {

    const citations = await citationDAO.getAllCitations();

    return Promise.all(
        citations.map((citation) =>
            buildCitationResponse(
                citation,
                undefined,
                includePrivateComments
            )
        )
    );
};

/**
 * Retrieves a citation by its ID.
 *
 * Throws NOT_FOUND if the citation does not exist.
 * Private comments are excluded by default.
 */
export const getCitationById = async (
    citationId: number,
    includePrivateComments = false
): Promise<CitationResponse> => {

    const citations = await citationDAO.getCitationById(citationId);

    if (citations.length === 0) {
        throw new AppError(
            `Citation with ID ${citationId} not found`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return buildCitationResponse(
        citations[0],
        undefined,
        includePrivateComments
    );
};

/**
 * Retrieves all citations associated with a user.
 *
 * Private comments are excluded by default.
 */
export const getCitationsByUserId = async (
    userId: number,
    includePrivateComments = false
): Promise<CitationResponse[]> => {

    const citations = await citationDAO.getCitationsByUserId(userId);

    return Promise.all(
        citations.map((citation) =>
            buildCitationResponse(
                citation,
                undefined,
                includePrivateComments
            )
        )
    );
};

/**
 * Retrieves all citations associated with a vehicle.
 *
 * Private comments are excluded by default.
 */
export const getCitationsByVehicleId = async (
    vehicleId: number,
    includePrivateComments = false
): Promise<CitationResponse[]> => {

    const citations = await citationDAO.getCitationsByVehicleId(vehicleId);

    return Promise.all(
        citations.map((citation) =>
            buildCitationResponse(
                citation,
                undefined,
                includePrivateComments
            )
        )
    );
};

// =============================
//          SEARCH / PAGINATION
// =============================

/**
 * Normalizes and validates citation search filters.
 */
const normalizeCitationFilters = (
    filters: CitationSearchFilters
): CitationSearchFilters => {

    const normalizedFilters = Object.fromEntries(
        Object.entries(filters)
            .map(([key, value]) => [
                key,
                typeof value === "string" ? value.trim() : value
            ])
            .filter(([, value]) =>
                value !== undefined && value !== ""
            )
    ) as CitationSearchFilters;

    const textFields: (keyof CitationSearchFilters)[] = [
        "search",
        "barcode",
        "citation_status"
    ];

    for (const field of textFields) {
        const value = normalizedFilters[field];

        if (typeof value === "string" && value.length > 100) {
            throw new AppError(
                `${field} cannot exceed 100 characters`,
                HTTP_STATUS.BAD_REQUEST
            );
        }
    }

    const numericFields: (keyof CitationSearchFilters)[] = [
        "citation_id",
        "offense_code_id",
        "citation_status_code",
        "vehicle_id",
        "user_id",
        "appeal_id",
        "appeal_status_code",
        "location_id"
    ];

    for (const field of numericFields) {
        const value = normalizedFilters[field];

        if (
            value !== undefined &&
            (!Number.isSafeInteger(value) || Number(value) <= 0)
        ) {
            throw new AppError(
                `Invalid ${field} filter`,
                HTTP_STATUS.BAD_REQUEST
            );
        }
    }

    return normalizedFilters;
};

/**
 * Finds lookup IDs whose readable status names match a search term.
 */
const getMatchingStatusIds = (
    searchValue: string | undefined,
    statusCodes: Map<number, string>
): number[] => {

    if (!searchValue) {
        return [];
    }

    const normalizedSearch = searchValue.toLowerCase();

    return Array.from(statusCodes.entries())
        .filter(([, status]) =>
            status.toLowerCase().includes(normalizedSearch)
        )
        .map(([id]) => id);
};

/**
 * Searches citations using filters and pagination.
 */
export const searchCitations = async (
    request: CitationPaginationRequest
): Promise<PaginatedCitationTableResponse> => {

    const {
        page = 1,
        pageSize = 10,
        ...rawFilters
    } = request;

    if (!Number.isInteger(page) || page < 1) {
        throw new AppError(
            "Page must be a positive integer",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        !Number.isInteger(pageSize) ||
        pageSize < 1 ||
        pageSize > 100
    ) {
        throw new AppError(
            "Page size must be between 1 and 100",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const filters = normalizeCitationFilters(rawFilters);

    const citationStatusCodes =
        lookupService.getAllCitationStatusCodes();

    const appealStatusCodes =
        lookupService.getAllAppealStatusCodes();

    const lookupIds = {
        searchCitationStatusIds: filters.search
            ? getMatchingStatusIds(
                filters.search,
                citationStatusCodes
            )
            : [],

        searchAppealStatusIds: filters.search
            ? getMatchingStatusIds(
                filters.search,
                appealStatusCodes
            )
            : [],

        citationStatusIds: filters.citation_status
            ? getMatchingStatusIds(
                filters.citation_status,
                citationStatusCodes
            )
            : []
    };

    const result = await citationDAO.searchCitations(
        filters,
        lookupIds,
        page,
        pageSize
    );

    // Build table records for the current page only.
    const citations = await Promise.all(
        result.citations.map((citation) =>
            buildCitationTableRecord(citation)
        )
    );

    const totalPages = Math.ceil(
        result.totalRecords / pageSize
    );

    return {
        citations,
        pagination: {
            page,
            pageSize,
            totalRecords: result.totalRecords,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
};

// =============================
//       OFFENSE MANAGEMENT
// =============================

/**
 * Adds an offense to an existing citation.
 *
 * The offense_code_id identifies the offense type in the lookup table.
 * The citation-offense service creates the individual join-table row.
 */
export const addCitationOffense = async (
    citationId: number,
    offenseCodeId: number,
    includePrivateComments = false
): Promise<CitationResponse> => {

    // Verify that the citation exists.
    await getCitationById(citationId);

    // Verify that the offense type exists.
    const offenseCode = lookupService.getCitationOffenseCode(
        offenseCodeId
    );

    if (!offenseCode) {
        throw new AppError(
            `Offense code with ID ${offenseCodeId} was not found.`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    // Retrieve existing associations for this citation.
    const existingOffenses =
        await citationOffenseService.getCitationOffensesByCitationId(
            citationId
        );

    // Prevent duplicate offense types on the same citation.
    const alreadyAssociated = existingOffenses.some(
        existing => existing.offense_code_id === offenseCodeId
    );

    if (alreadyAssociated) {
        throw new AppError(
            "This offense is already associated with the citation.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    // Create the join-table record.
    await citationOffenseService.createCitationOffense({
        citation_id: citationId,
        offense_code_id: offenseCodeId
    });

    // Return the updated citation.
    return getCitationById(
        citationId,
        includePrivateComments
    );
};

/**
 * Removes an offense association from a citation.
 *
 * offense_id identifies the specific join-table row.
 */
export const removeCitationOffense = async (
    citationId: number,
    offenseId: number,
    includePrivateComments = false
): Promise<CitationResponse> => {

    // Verify that the citation exists.
    await getCitationById(citationId);

    // Retrieve the specific citation-offense record.
    const citationOffense =
        await citationOffenseService.getCitationOffenseById(
            offenseId
        );

    // Verify that this association belongs to the requested citation.
    if (citationOffense.citation_id !== citationId) {
        throw new AppError(
            "The offense association does not belong to the citation.",
            HTTP_STATUS.NOT_FOUND
        );
    }

    // Delete the specific citation-offense record.
    await citationOffenseService.deleteCitationOffense(
        offenseId
    );

    // Return the updated citation.
    return getCitationById(
        citationId,
        includePrivateComments
    );
};

// =============================
//             UPDATE
// =============================

/**
 * Updates an existing citation.
 *
 * Private comments are excluded by default in the returned record.
 */
export const updateCitation = async (
    citation: UpdateCitationRequest,
    includePrivateComments = false
): Promise<CitationResponse> => {

    // Verify citation exists.
    await getCitationById(citation.citation_id);

    // Update citation.
    await citationDAO.updateCitation(citation);

    // Return updated citation.
    return getCitationById(
        citation.citation_id,
        includePrivateComments
    );
};

// =============================
//             DELETE
// =============================

/**
 * Deletes an existing citation.
 */
export const deleteCitation = async (
    citationId: number
): Promise<void> => {

    // Verify citation exists.
    await getCitationById(citationId);

    // Delete citation.
    const result = await citationDAO.deleteCitation(citationId);

    if (result.affectedRows === 0) {
        throw new AppError(
            `Failed to delete citation with ID ${citationId}`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};