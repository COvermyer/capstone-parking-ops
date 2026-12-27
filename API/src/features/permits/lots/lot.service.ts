
/**
 * Author: Caleb Overmyer
 * Filename: lot.service.ts
 * Created: 2026-12-26
 */

import { AuthenticatedRequest } from "../../auth/authenticated-request";

import {
    Lot,
    CreateLotRequest,
    UpdateLotRequest
} from "./lot.model";

import * as lotDAO from "./lot.dao";
import * as authorizationService from "../../../services/authorization.service";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";
import { JwtPayload } from "../../../types/jwt-payload";

// =============================
//          AUTHORIZATION
// =============================

type LotActor = AuthenticatedRequest["user"];

/**
 * Ensure the requesting user has administrator privileges.
 */
const ensureAdmin = async (actor: LotActor): Promise<void> => {
    const authorized = await authorizationService.hasRoles(
        actor as JwtPayload,
        ["ADMIN", "SYSADMIN"]
    );

    if (!authorized) {
        throw new AppError(
            "You are not authorized to manage parking lots",
            HTTP_STATUS.FORBIDDEN
        );
    }
};

// =============================
//          VALIDATION
// =============================

/**
 * Validate a lot ID.
 */
const validateLotId = (lotId: number): void => {
    if (!Number.isInteger(lotId) || lotId <= 0) {
        throw new AppError(
            "Invalid lot ID",
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

/**
 * Validate a lot name.
 */
const validateLotName = (lotName: string): void => {
    if (
        typeof lotName !== "string" ||
        lotName.trim().length === 0 ||
        lotName.trim().length > 45
    ) {
        throw new AppError(
            "Lot name must contain between 1 and 45 characters",
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

/**
 * Validate the total number of parking spaces.
 */
const validateTotalSpaces = (totalSpaces: number): void => {
    if (
        !Number.isInteger(totalSpaces) ||
        totalSpaces <= 0
    ) {
        throw new AppError(
            "Total spaces must be a positive integer",
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

/**
 * Validate a lot code.
 */
const validateLotCode = (lotCode: string): void => {
    if (
        typeof lotCode !== "string" ||
        lotCode.trim().length === 0 ||
        lotCode.trim().length > 5
    ) {
        throw new AppError(
            "Lot code must contain between 1 and 5 characters",
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

/**
 * Validate a new lot.
 */
const validateCreateLot = (request: CreateLotRequest): void => {
    validateLotName(request.lot_name);
    validateTotalSpaces(request.total_spaces);
    validateLotCode(request.lot_code);
};

/**
 * Validate an update request.
 */
const validateUpdateLot = (request: UpdateLotRequest): void => {
    const hasUpdates =
        request.lot_name !== undefined ||
        request.total_spaces !== undefined ||
        request.lot_code !== undefined;

    if (!hasUpdates) {
        throw new AppError(
            "At least one field must be provided for an update",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (request.lot_name !== undefined) {
        validateLotName(request.lot_name);
    }

    if (request.total_spaces !== undefined) {
        validateTotalSpaces(request.total_spaces);
    }

    if (request.lot_code !== undefined) {
        validateLotCode(request.lot_code);
    }
};

// =============================
//              CREATE
// =============================

/**
 * Create a parking lot.
 *
 * ADMIN / SYSADMIN only.
 */
export const createLot = async (
    request: CreateLotRequest,
    actor: LotActor
): Promise<Lot> => {
    await ensureAdmin(actor);

    validateCreateLot(request);

    const createRequest: CreateLotRequest = {
        lot_name: request.lot_name.trim(),
        total_spaces: request.total_spaces,
        lot_code: request.lot_code.trim().toUpperCase()
    };

    const result = await lotDAO.createLot(createRequest);

    if (!result.insertId) {
        throw new AppError(
            "Failed to create parking lot",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    const lots = await lotDAO.getLotsById(result.insertId);

    if (lots.length === 0) {
        throw new AppError(
            "Parking lot was created but could not be retrieved",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return lots[0];
};

// =============================
//              READ
// =============================

/**
 * Retrieve all parking lots.
 *
 * Any authenticated user.
 */
export const getAllLots = async (): Promise<Lot[]> => {
    return lotDAO.getAllLots();
};

/**
 * Retrieve a parking lot by ID.
 *
 * Any authenticated user.
 */
export const getLotById = async (
    lotId: number
): Promise<Lot> => {
    validateLotId(lotId);

    const lots = await lotDAO.getLotsById(lotId);

    if (lots.length === 0) {
        throw new AppError(
            "Parking lot not found",
            HTTP_STATUS.NOT_FOUND
        );
    }

    return lots[0];
};

// =============================
//              UPDATE
// =============================

/**
 * Update a parking lot.
 *
 * ADMIN / SYSADMIN only.
 */
export const updateLot = async (
    updateRequest: UpdateLotRequest,
    actor: LotActor
): Promise<Lot> => {
    await ensureAdmin(actor);

    validateLotId(updateRequest.lot_id);
    validateUpdateLot(updateRequest);

    // Confirm the lot exists before updating.
    await getLotById(updateRequest.lot_id);

    const normalizedRequest: UpdateLotRequest = {
        ...updateRequest,
        lot_name: updateRequest.lot_name?.trim(),
        lot_code: updateRequest.lot_code?.trim().toUpperCase()
    };

    await lotDAO.updateLot(normalizedRequest);

    return getLotById(updateRequest.lot_id);
};

// =============================
//              DELETE
// =============================

/**
 * Delete a parking lot.
 *
 * ADMIN / SYSADMIN only.
 *
 * Database foreign keys should prevent deletion if permit
 * requests or assignments reference the lot.
 */
export const deleteLot = async (
    lotId: number,
    actor: LotActor
): Promise<void> => {
    await ensureAdmin(actor);

    validateLotId(lotId);

    // Confirm the lot exists.
    await getLotById(lotId);

    try {
        const result = await lotDAO.deleteLot(lotId);

        if (result.affectedRows === 0) {
            throw new AppError(
                "Parking lot not found",
                HTTP_STATUS.NOT_FOUND
            );
        }
    } catch (error: unknown) {
        // Preserve errors already generated by this service.
        if (error instanceof AppError) {
            throw error;
        }

        // MySQL foreign-key constraint violation.
        const mysqlError = error as { code?: string };

        if (mysqlError.code === "ER_ROW_IS_REFERENCED_2") {
            throw new AppError(
                "Cannot delete a parking lot that has existing permit requests or assignments",
                HTTP_STATUS.CONFLICT
            );
        }

        throw error;
    }
};
