
/**
 * Author: Caleb Overmyer
 * Filename: citation.controller.ts
 * Created: 2026-12-26
 */

import { Response } from "express";
import { AuthenticatedRequest } from "../../auth/authenticated-request";
import { RequestHandler } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import * as citationService from "./citation.service";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";
import { 
    CreateCitationRequest,
    UpdateCitationRequest,
    CitationPaginationRequest
} from "./citation.model";

// =============================
//             Helpers
// =============================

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


// =============================
//              CREATE
// =============================

export const createCitation: RequestHandler = asyncHandler(
    async (req, res) => {
        const citation: CreateCitationRequest = req.body;

        const createdCitation =
            await citationService.createCitation(citation);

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


export const getAllCitations: RequestHandler = asyncHandler(
    async (req, res) => {
        const allowedParameters = [
            "page",
            "pageSize",
            "search",
            "barcode",
            "citation_id",
            "citation_status",
            "citation_status_code",
            "vehicle_id",
            "user_id",
            "appeal_id",
            "appeal_status_code",
            "location_id"
        ];

        const unsupportedParameters = Object.keys(req.query).filter(
            key => !allowedParameters.includes(key)
        );

        if (unsupportedParameters.length > 0) {
            throw new AppError(
                `Unsupported search parameter: ${unsupportedParameters.join(", ")}`,
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const hasSearchParameters = Object.keys(req.query).length > 0;

        // Preserve the original response for an unfiltered request.
        if (!hasSearchParameters) {
            const citations =
                await citationService.getAllCitations();

            return res.json({
                success: true,
                citations
            });
        }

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


export const getCitationById: RequestHandler = asyncHandler(
    async (req, res) => {
        const citation_id = Number(req.params.citation_id);

        if (Number.isNaN(citation_id) || citation_id <= 0) {
            throw new AppError(
                "Invalid citation ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const citation =
            await citationService.getCitationById(citation_id);

        return res.json({
            success: true,
            citation
        });
    }
);

export const getCitationsByUserId: RequestHandler = asyncHandler(
    async (req, res) => {
        const user_id = Number(req.params.user_id);

        if (Number.isNaN(user_id) || user_id <= 0) {
            throw new AppError(
                "Invalid user ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const citations =
            await citationService.getCitationsByUserId(user_id);

        return res.json({
            success: true,
            citations
        });
    }
);

/**
 * Retrieves all citations associated with the authenticated user.
 */
export const getMyCitations = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const userId = req.user!.user_id;

        const citations = await citationService.getCitationsByUserId(userId);

        res.status(HTTP_STATUS.OK).json({
            success: true,
            citations
        });
    }
);

export const getCitationsByVehicleId: RequestHandler = asyncHandler(
    async (req, res) => {
        const vehicle_id = Number(req.params.vehicle_id);

        if (Number.isNaN(vehicle_id) || vehicle_id <= 0) {
            throw new AppError(
                "Invalid vehicle ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const citations =
            await citationService.getCitationsByVehicleId(vehicle_id);

        return res.json({
            success: true,
            citations
        });
    }
);

// =============================
//             UPDATE
// =============================

export const updateCitation: RequestHandler = asyncHandler(
    async (req, res) => {
        const citation_id = Number(req.params.citation_id);

        if (!Number.isInteger(citation_id) || citation_id <= 0) {
            throw new AppError(
                "Invalid citation ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const request: UpdateCitationRequest = {
            ...req.body,
            citation_id
        };

        const updatedCitation =
            await citationService.updateCitation(request);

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
        const citation_id = Number(req.params.citation_id);

        if (!Number.isInteger(citation_id) || citation_id <= 0) {
            throw new AppError(
                "Invalid citation ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        await citationService.deleteCitation(citation_id);

        return res.status(HTTP_STATUS.NO_CONTENT).send();
    }
);
