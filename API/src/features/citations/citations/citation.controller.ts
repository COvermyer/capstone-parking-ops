
/**
 * Author: Caleb Overmyer
 * Filename: citation.controller.ts
 * Created: 2026-12-26
 */

import { RequestHandler } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import * as citationService from "./citation.service";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";
import { CreateCitationRequest } from "./citation.model";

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
    async (_req, res) => {
        const citations =
            await citationService.getAllCitations();

        return res.json({
            success: true,
            citations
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
