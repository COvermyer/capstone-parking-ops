
/**
 * Author: Caleb Overmyer
 * Filename: permit-request-status-code.service.ts
 * Created: 2026-11-29
 */

import * as permitRequestStatusCodeDAO from "./permit-request-status-code.dao";
import {
    PermitRequestStatusCode,
    CreatePermitRequestStatusCodeRequest
} from "./permit-request-status-code.model";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";
import lookupService from "../../lookups/lookup.service";

// =============================
//              CREATE
// =============================

export const createPermitRequestStatusCode = async (
    request: CreatePermitRequestStatusCodeRequest
): Promise<PermitRequestStatusCode> => {
    const result =
        await permitRequestStatusCodeDAO.createPermitRequestStatusCode(request);
    
    await lookupService.refreshPermitRequestStatusCodes(); // lookup service refresh
    return getPermitRequestStatusCodeById(result.insertId);
};

// =============================
//              READ
// =============================

/**
 * Retrieves all permit request status codes.
 * Returns an empty array if no records exist.
 */
export const getPermitRequestStatusCodes = async (): Promise<PermitRequestStatusCode[]> => {
    return permitRequestStatusCodeDAO.getAllPermitRequestStatusCodes();
};

/**
 * Retrieves a permit request status code by ID.
 * @throws AppError when the status code does not exist.
 */
export const getPermitRequestStatusCodeById = async (
    statusCode: number
): Promise<PermitRequestStatusCode> => {
    const statusCodes =
        await permitRequestStatusCodeDAO.getPermitRequestStatusCodeById(statusCode);

    if (statusCodes.length === 0) {
        throw new AppError(
            "Permit request status code not found",
            HTTP_STATUS.NOT_FOUND
        );
    }

    return statusCodes[0];
};

// =============================
//              UPDATE
// =============================

/**
 * Updates an existing permit request status code.
 */
export const updatePermitRequestStatusCode = async (
    permitRequestStatusCode: PermitRequestStatusCode
): Promise<PermitRequestStatusCode> => {
    await getPermitRequestStatusCodeById(
        permitRequestStatusCode.status_code
    );

    await permitRequestStatusCodeDAO.updatePermitRequestStatusCode(
        permitRequestStatusCode
    );

    await lookupService.refreshPermitRequestStatusCodes(); // lookup service refresh
    return getPermitRequestStatusCodeById(
        permitRequestStatusCode.status_code
    );
};

// =============================
//              DELETE
// =============================

/**
 * Deletes an existing permit request status code.
 */
export const deletePermitRequestStatusCode = async (
    statusCode: number
): Promise<void> => {
    await getPermitRequestStatusCodeById(statusCode);

    await permitRequestStatusCodeDAO.deletePermitRequestStatusCode(statusCode);
    await lookupService.refreshPermitRequestStatusCodes(); // lookup service refresh
};