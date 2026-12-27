
/**
 * Author: Caleb Overmyer
 * Filename: citation.service.ts
 * Created: 2026-11-29
 */

import { PoolConnection } from "mysql";

import {
    transaction
} from "../../../services/mysql.connector";

import * as citationDAO from "./citation.dao";

import * as citationOffenseDAO from "../citation-offenses/citation-offense.dao";

import * as citationCommentService from "../citation-comments/citation-comment.service";

import {
    Citation,
    CitationResponse,
    CreateCitationRequest,
    UpdateCitationRequest
} from "./citation.model";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

import lookupService from "../../../services/lookup.service";


/**
 * Creates a citation, its associated offenses, and its comments.
 *
 * If a connection is supplied, the operation participates in the
 * existing transaction. Otherwise, a new transaction is created.
 */
export const createCitation = async (
    request: CreateCitationRequest,
    connection?: PoolConnection,
    includePrivateComments = false
): Promise<CitationResponse> => {

    // An existing transaction owns this connection.
    if (connection) {
        return createCitationInternal(
            request,
            connection,
            includePrivateComments
        );
    }

    // Otherwise, create and manage a new transaction.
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
 * Creates the citation record, all associated offense relationships,
 * and all supplied comments.
 *
 * This method does not begin, commit, roll back, or release transactions.
 * Transaction management belongs to the calling method.
 */
const createCitationInternal = async (
    request: CreateCitationRequest,
    connection: PoolConnection,
    includePrivateComments = false
): Promise<CitationResponse> => {

    const {
        offense_code_ids,
        comments = [],
        ...citationData
    } = request;

    // Prepare citation record.
    // const citation: Citation = {
    //     citation_id: -1,
    //     ...citationData
    // };

    // Create citation.
    const citationResult = await citationDAO.createCitation(
        request,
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

    // Retrieve the completed citation.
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
 * Resolves associated offense codes and lookup values,
 * calculates the total charge, determines appeal status,
 * and retrieves the citation's comments.
 *
 * Private comments are excluded unless explicitly requested
 * by an authorized caller.
 */
const buildCitationResponse = async (
    citation: Citation,
    connection?: PoolConnection,
    includePrivateComments = false
): Promise<CitationResponse> => {

    // Retrieve citation-offense relationships.
    const citationOffenses =
        await citationOffenseDAO.getCitationOffensesByCitationId(
            citation.citation_id,
            connection
        );

    // Resolve offense relationships into complete offense records.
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

        return offenseCode;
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

    // Retrieve citation comments.
    const allComments =
        await citationCommentService.getCitationCommentsByCitationId(
            citation.citation_id,
            connection
        );

    // Filter private comments unless explicitly authorized.
    const comments = includePrivateComments
        ? allComments
        : allComments.filter((comment) => comment.is_public);

    // Return complete citation response.
    return {
        ...citation,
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

    if (citations.length === 0) {
        throw new AppError(
            "No citations found",
            HTTP_STATUS.NOT_FOUND
        );
    }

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

    if (citations.length === 0) {
        throw new AppError(
            `No citations found for user with ID ${userId}`,
            HTTP_STATUS.NOT_FOUND
        );
    }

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

    if (citations.length === 0) {
        throw new AppError(
            `No citations found for vehicle with ID ${vehicleId}`,
            HTTP_STATUS.NOT_FOUND
        );
    }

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
 * Updates an existing citation.
 */
export const updateCitation = async (
    citation: UpdateCitationRequest
): Promise<CitationResponse> => {

    // Verify citation exists.
    await getCitationById(citation.citation_id);

    // Update citation.
    await citationDAO.updateCitation(citation);

    // Return updated citation.
    return getCitationById(citation.citation_id);
};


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
