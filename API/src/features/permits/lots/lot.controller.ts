
/**
 * Author: Caleb Overmyer
 * Filename: lot.controller.ts
 * Created: 2026-12-26
 */

import { RequestHandler, Response } from "express";
import { AuthenticatedRequest } from "../../auth/authenticated-request";

import * as lotService from "./lot.service";

import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

import {
    CreateLotRequest,
    UpdateLotRequest
} from "./lot.model";

/**
 * Parse and validate a lot ID from route parameters.
 */
const getLotId = (value: string): number => {
    const lotId = Number(value);

    if (!Number.isInteger(lotId) || lotId <= 0) {
        throw new AppError(
            "Invalid lot ID",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return lotId;
};

// =============================
//              CREATE
// =============================

/**
 * Create a parking lot.
 */
export const createLot: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const request = req.body as CreateLotRequest;

        const lot = await lotService.createLot(
            request,
            req.user!
        );

        res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "Parking lot created successfully",
            lot
        });
    }
);

// =============================
//              READ
// =============================

/**
 * Retrieve all parking lots.
 */
export const getAllLots: RequestHandler = asyncHandler(
    async (_req, res) => {
        const lots = await lotService.getAllLots();

        res.json({
            success: true,
            lots
        });
    }
);

/**
 * Retrieve a parking lot by ID.
 */
export const getLotById: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const lotId = getLotId(req.params.lot_id as string);

        const lot = await lotService.getLotById(lotId);

        res.json({
            success: true,
            lot
        });
    }
);

// =============================
//              UPDATE
// =============================

/**
 * Update a parking lot.
 */
export const updateLot: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const lotId = getLotId(req.params.lot_id as string);

        const request: UpdateLotRequest = {
            ...req.body,
            lot_id: lotId
        };

        const lot = await lotService.updateLot(
            request,
            req.user!
        );

        res.json({
            success: true,
            message: "Parking lot updated successfully",
            lot
        });
    }
);

// =============================
//              DELETE
// =============================

/**
 * Delete a parking lot.
 */
export const deleteLot: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const lotId = getLotId(req.params.lot_id as string);

        await lotService.deleteLot(
            lotId,
            req.user!
        );

        res.status(HTTP_STATUS.NO_CONTENT).send();
    }
);
