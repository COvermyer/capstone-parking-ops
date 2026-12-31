
/**
 * Author: Caleb Overmyer
 * Filename: citation.controller.ts
 * Created: 2026-12-26
 */

import { Request, RequestHandler, Response } from "express";

import { AuthenticatedRequest } from "../../auth/authenticated-request";
import { asyncHandler } from "../../../middleware/async-handler.middleware";

import * as citationService from "./citation.service";

import { hasRoles } from "../../../services/authorization.service";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

import {
    CreateCitationRequest,
    UpdateCitationRequest,
    CitationPaginationRequest
} from "./citation.model";


// =============================
//             HELPERS
// =============================

/**
 * Determines whether the authenticated user can view private comments.
 *
 * Role assignments are retrieved from the database through
 * the authorization service.
 */
const canViewPrivateComments = async (
    req: Request
): Promise<boolean> => {

    const authenticatedRequest = req as AuthenticatedRequest;
    const user = authenticatedRequest.user;

    if (!user) {
        return false;
    }

    return hasRoles(
        user,
        ["ADMIN", "SYSADMIN"]
    );
};


/**
 * Validates optional query string parameters.
 */
const getQueryString = (
    value: unknown,
    fieldName: string
): string | undefined => {

    if (value === undefined) {
        return undefined;
    }

    if (typeof value !== "string") {
        throw new AppError(
            `Invalid ${fieldName} parameter`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return value.trim();
};


/**
 * Validates optional query integer parameters.
 */
const getQueryInteger = (
    value: unknown,
    fieldName: string
): number | undefined => {

    if (value === undefined) {
        return undefined;
    }

    if (
        typeof value !== "string" ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            `Invalid ${fieldName} parameter`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const parsedValue = Number(value);

    if (!Number.isSafeInteger(parsedValue)) {
        throw new AppError(
            `Invalid ${fieldName} parameter`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return parsedValue;
};


/**
 * Validates positive integer path parameters.
 */
const getPathInteger = (
    value: string,
    fieldName: string
): number => {

    const parsedValue = Number(value);

    if (
        !Number.isSafeInteger(parsedValue) ||
        parsedValue <= 0
    ) {
        throw new AppError(
            `Invalid ${fieldName} provided`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return parsedValue;
};


/**
 * Validates positive integer values from request bodies.
 */
const getBodyInteger = (
    value: unknown,
    fieldName: string
): number => {

    if (
        typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value <= 0
    ) {
        throw new AppError(
            `Invalid ${fieldName} provided`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return value;
};


// =============================
//             CREATE
// =============================

export const createCitation: RequestHandler = asyncHandler(
    async (req, res) => {

        const citation: CreateCitationRequest = req.body;

        const includePrivateComments =
            await canViewPrivateComments(req);

        const createdCitation =
            await citationService.createCitation(
                citation,
                undefined,
                includePrivateComments
            );

        return res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "Citation created successfully",
            citation: createdCitation
        });
    }
);


// =============================
//              READ
// =============================

/**
 * Retrieves and searches citations using pagination.
 *
 * Supports general search, individual filters, and pagination.
 * Returns CitationTableRecord objects.
 */
export const getAllCitations: RequestHandler = asyncHandler(
    async (req, res) => {

        const allowedParameters = [
            "page",
            "pageSize",
            "search",
            "barcode",
            "citation_id",
            "offense_code_id",
            "citation_status",
            "citation_status_code",
            "vehicle_id",
            "user_id",
            "appeal_id",
            "appeal_status_code",
            "location_id"
        ];

        // Reject unsupported query parameters.
        const unsupportedParameters = Object.keys(req.query).filter(
            key => !allowedParameters.includes(key)
        );

        if (unsupportedParameters.length > 0) {
            throw new AppError(
                `Unsupported search parameter: ${unsupportedParameters.join(", ")}`,
                HTTP_STATUS.BAD_REQUEST
            );
        }

        // Build the search request.
        const searchRequest: CitationPaginationRequest = {
            page: getQueryInteger(req.query.page, "page"),
            pageSize: getQueryInteger(req.query.pageSize, "pageSize"),

            search: getQueryString(req.query.search, "search"),
            barcode: getQueryString(req.query.barcode, "barcode"),

            citation_status: getQueryString(
                req.query.citation_status,
                "citation_status"
            ),

            citation_id: getQueryInteger(
                req.query.citation_id,
                "citation_id"
            ),

            offense_code_id: getQueryInteger(
                req.query.offense_code_id,
                "offense_code_id"
            ),

            citation_status_code: getQueryInteger(
                req.query.citation_status_code,
                "citation_status_code"
            ),

            vehicle_id: getQueryInteger(
                req.query.vehicle_id,
                "vehicle_id"
            ),

            user_id: getQueryInteger(
                req.query.user_id,
                "user_id"
            ),

            appeal_id: getQueryInteger(
                req.query.appeal_id,
                "appeal_id"
            ),

            appeal_status_code: getQueryInteger(
                req.query.appeal_status_code,
                "appeal_status_code"
            ),

            location_id: getQueryInteger(
                req.query.location_id,
                "location_id"
            )
        };

        const result = await citationService.searchCitations(
            searchRequest
        );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            ...result
        });
    }
);


/**
 * Retrieves a single citation by its ID.
 *
 * Includes private comments only for ADMIN and SYSADMIN users.
 */
export const getCitationById: RequestHandler = asyncHandler(
    async (req, res) => {

        const citationId = getPathInteger(
            req.params.citation_id as string,
            "citation ID"
        );

        const includePrivateComments =
            await canViewPrivateComments(req);

        const citation = await citationService.getCitationById(
            citationId,
            includePrivateComments
        );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            citation
        });
    }
);


/**
 * Retrieves citations associated with a specific user.
 *
 * Includes private comments only for ADMIN and SYSADMIN users.
 */
export const getCitationsByUserId: RequestHandler = asyncHandler(
    async (req, res) => {

        const userId = getPathInteger(
            req.params.user_id as string,
            "user ID"
        );

        const includePrivateComments =
            await canViewPrivateComments(req);

        const citations = await citationService.getCitationsByUserId(
            userId,
            includePrivateComments
        );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            citations
        });
    }
);


/**
 * Retrieves citations associated with the authenticated user.
 *
 * Includes private comments only for ADMIN and SYSADMIN users.
 */
export const getMyCitations: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {

        const userId = req.user!.user_id;

        const includePrivateComments =
            await canViewPrivateComments(req);

        const citations = await citationService.getCitationsByUserId(
            userId,
            includePrivateComments
        );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            citations
        });
    }
);


/**
 * Retrieves citations associated with a specific vehicle.
 *
 * Includes private comments only for ADMIN and SYSADMIN users.
 */
export const getCitationsByVehicleId: RequestHandler = asyncHandler(
    async (req, res) => {

        const vehicleId = getPathInteger(
            req.params.vehicle_id as string,
            "vehicle ID"
        );

        const includePrivateComments =
            await canViewPrivateComments(req);

        const citations = await citationService.getCitationsByVehicleId(
            vehicleId,
            includePrivateComments
        );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            citations
        });
    }
);


// =============================
//       OFFENSE MANAGEMENT
// =============================

/**
 * Adds an offense type to a citation.
 *
 * Expects offense_code_id in the request body.
 */
export const addCitationOffense: RequestHandler = asyncHandler(
    async (req, res) => {

        const citationId = getPathInteger(
            req.params.citation_id as string,
            "citation ID"
        );

        const offenseCodeId = getBodyInteger(
            req.body?.offense_code_id,
            "offense code ID"
        );

        const includePrivateComments =
            await canViewPrivateComments(req);

        const updatedCitation =
            await citationService.addCitationOffense(
                citationId,
                offenseCodeId,
                includePrivateComments
            );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            message: "Offense added to citation successfully",
            citation: updatedCitation
        });
    }
);


/**
 * Removes a specific offense association from a citation.
 *
 * offense_id identifies the join-table row.
 */
export const removeCitationOffense: RequestHandler = asyncHandler(
    async (req, res) => {

        const citationId = getPathInteger(
            req.params.citation_id as string,
            "citation ID"
        );

        const offenseId = getPathInteger(
            req.params.offense_id as string,
            "offense ID"
        );

        const includePrivateComments =
            await canViewPrivateComments(req);

        const updatedCitation =
            await citationService.removeCitationOffense(
                citationId,
                offenseId,
                includePrivateComments
            );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            message: "Offense removed from citation successfully",
            citation: updatedCitation
        });
    }
);


// =============================
//             UPDATE
// =============================

export const updateCitation: RequestHandler = asyncHandler(
    async (req, res) => {

        const citationId = getPathInteger(
            req.params.citation_id as string,
            "citation ID"
        );

        const request: UpdateCitationRequest = {
            ...req.body,
            citation_id: citationId
        };

        const includePrivateComments =
            await canViewPrivateComments(req);

        const updatedCitation =
            await citationService.updateCitation(
                request,
                includePrivateComments
            );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            message: "Citation updated successfully",
            citation: updatedCitation
        });
    }
);


// =============================
//             DELETE
// =============================

export const deleteCitation: RequestHandler = asyncHandler(
    async (req, res) => {

        const citationId = getPathInteger(
            req.params.citation_id as string,
            "citation ID"
        );

        await citationService.deleteCitation(citationId);

        return res.status(HTTP_STATUS.NO_CONTENT).send();
    }
);
