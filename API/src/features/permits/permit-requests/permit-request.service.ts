
/**
 * Author: Caleb Overmyer
 * Filename: permit-request.service.ts
 * Created: 2026-12-26
 */

import { PoolConnection } from "mysql";
import { randomInt } from "crypto";

import {
    PermitRequest,
    CreatePermitRequestRequest,
    CreatePermitRequestRecord,
    UpdatePermitRequestRequest
} from "./permit-request.model";

import {
    CreatePermitAssignmentRequest,
    PermitAssignment
} from "../permit-assignments/permit-assignment.model";

import * as permitRequestDAO from "./permit-request.dao";
import * as permitAssignmentDAO from "../permit-assignments/permit-assignment.dao";
import * as vehicleService from "../../vehicles/vehicles/vehicle.service";
import * as authorizationService from "../../../services/authorization.service";

import lookupService from "../../../services/lookup.service";
import { transaction } from "../../../services/mysql.connector";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";
import { AuthenticatedRequest } from "../../auth/authenticated-request";

// =============================
//          INTERNAL HELPERS
// =============================

interface PermitRequestActor {
    user_id: number;
}

/**
 * Retrieves a permit request by ID using an optional transaction connection.
 */
const getPermitRequestRecord = async (
    requestId: number,
    connection?: PoolConnection
): Promise<PermitRequest> => {
    const requests = await permitRequestDAO.getPermitRequestById(
        requestId,
        connection
    );

    if (requests.length === 0) {
        throw new AppError(
            `Permit request with ID ${requestId} not found`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return requests[0];
};

/**
 * Verifies that the supplied user has an administrative role.
 */
const ensureAdmin = async (
    actor: PermitRequestActor
): Promise<void> => {
    const authorized = await authorizationService.hasRoles(
        actor,
        ["ADMIN", "SYSADMIN"]
    );

    if (!authorized) {
        throw new AppError(
            "You are not authorized to perform this action",
            HTTP_STATUS.FORBIDDEN
        );
    }
};

/**
 * Retrieves a permit request status ID by its message.
 */
const getRequestStatusId = (status: string): number => {
    try {
        return lookupService.getPermitRequestStatusCodeIdByMessage(status);
    } catch {
        throw new AppError(
            `Permit request status '${status}' is not configured`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};

/**
 * Retrieves a permit assignment status ID by its message.
 */
const getAssignmentStatusId = (status: string): number => {
    try {
        return lookupService.getPermitStatusCodeIdByMessage(status);
    } catch {
        throw new AppError(
            `Permit assignment status '${status}' is not configured`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};

/**
 * Ensures the request is currently pending.
 */
const ensurePendingRequest = (
    request: PermitRequest
): void => {
    const pendingStatusId = getRequestStatusId("pending");

    if (request.permit_request_status_code !== pendingStatusId) {
        throw new AppError(
            "Only pending permit requests can be processed",
            HTTP_STATUS.CONFLICT
        );
    }
};

/**
 * Generates a permit barcode in the format PER-YYYY-XXXXX.
 *
 * Checks existing assignments before returning the barcode.
 */
const generatePermitBarcode = async (
    connection?: PoolConnection
): Promise<string> => {
    const year = new Date().getFullYear();

    // Retry in the unlikely event of a barcode collision.
    for (let attempt = 0; attempt < 10; attempt++) {
        const number = randomInt(0, 100000)
            .toString()
            .padStart(5, "0");

        const barcode = `PER-${year}-${number}`;

        const existing =
            await permitAssignmentDAO.getPermitAssignmentByBarcode(
                barcode,
                connection
            );

        if (existing.length === 0) {
            return barcode;
        }
    }

    throw new AppError(
        "Unable to generate a unique permit barcode",
        HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
};

// =============================
//              CREATE
// =============================

/**
 * Creates a permit request for the authenticated user.
 *
 * The user ID and initial status are determined by the backend.
 */
export const createPermitRequest = async (
    request: CreatePermitRequestRequest,
    userId: number
): Promise<PermitRequest> => {

    // Validate vehicle existence.
    const vehicle = await vehicleService.getVehicleById(
        request.vehicle_id
    );

    // Ensure the vehicle belongs to the authenticated user.
    if (vehicle.user_id !== userId) {
        throw new AppError(
            "You can only request permits for vehicles assigned to your account",
            HTTP_STATUS.FORBIDDEN
        );
    }

    const pendingStatusId = getRequestStatusId("pending");

    const createRecord: CreatePermitRequestRecord = {
        permit_request_status_code: pendingStatusId,
        lot_id: request.lot_id,
        vehicle_id: request.vehicle_id,
        user_id: userId
    };

    const result = await permitRequestDAO.createPermitRequest(
        createRecord
    );

    if (!result.insertId) {
        throw new AppError(
            "Failed to create permit request",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return getPermitRequestRecord(result.insertId);
};

// =============================
//              READ
// =============================

/**
 * Retrieves all permit requests.
 * Restricted to ADMIN and SYSADMIN.
 */
export const getAllPermitRequests = async (
    actor: PermitRequestActor
): Promise<PermitRequest[]> => {
    await ensureAdmin(actor);

    return permitRequestDAO.getAllPermitRequests();
};

/**
 * Retrieves a permit request by ID.
 *
 * Users may view their own requests.
 * ADMIN and SYSADMIN may view any request.
 */
export const getPermitRequestById = async (
    requestId: number,
    actor: PermitRequestActor
): Promise<PermitRequest> => {
    const request = await getPermitRequestRecord(requestId);

    if (request.user_id !== actor.user_id) {
        await ensureAdmin(actor);
    }

    return request;
};

/**
 * Retrieves permit requests belonging to a user.
 *
 * Users may only retrieve their own requests.
 * ADMIN and SYSADMIN may retrieve any user's requests.
 */
export const getPermitRequestsByUserId = async (
    userId: number,
    actor: PermitRequestActor
): Promise<PermitRequest[]> => {
    if (userId !== actor.user_id) {
        await ensureAdmin(actor);
    }

    return permitRequestDAO.getPermitRequestsByUserId(userId);
};

export const getMyPermitRequests = async (
    actor: AuthenticatedRequest["user"]
): Promise<PermitRequest[]> => {
    if (!actor?.user_id) {
        throw new AppError(
            "Authentication required.",
            HTTP_STATUS.UNAUTHORIZED
        );
    }

    return await permitRequestDAO.getPermitRequestsByUserId(
        actor.user_id
    );
};

// =============================
//             APPROVE
// =============================

/**
 * Approves a pending permit request and creates its permit assignment.
 *
 * Both operations occur within the same transaction.
 * If assignment creation fails, the request status update is rolled back.
 */
export const approvePermitRequest = async (
    requestId: number,
    actor: PermitRequestActor,
    expirationDate?: string | null
): Promise<PermitAssignment> => {

    await ensureAdmin(actor);

    try {
        return await transaction(async (connection) => {

            // Retrieve and validate the request.
            const request = await getPermitRequestRecord(
                requestId,
                connection
            );

            ensurePendingRequest(request);

            // Determine new request and assignment statuses.
            const acceptedStatusId = getRequestStatusId("accepted");
            const activeStatusId = getAssignmentStatusId("active");

            // Generate a unique permit barcode.
            const barcode = await generatePermitBarcode(connection);

            // Update request status.
            const updateRequest: UpdatePermitRequestRequest = {
                request_id: requestId,
                permit_request_status_code: acceptedStatusId
            };

            const updateResult =
                await permitRequestDAO.updatePermitRequest(
                    updateRequest,
                    connection
                );

            if (updateResult.affectedRows === 0) {
                throw new AppError(
                    "Failed to approve permit request",
                    HTTP_STATUS.INTERNAL_SERVER_ERROR
                );
            }

            // Build the permit assignment.
            const assignment: CreatePermitAssignmentRequest = {
                barcode,
                vehicle_id: request.vehicle_id,
                user_id: request.user_id,
                lot_id: request.lot_id,
                permit_status_code: activeStatusId,
                expiration_date: expirationDate ?? null
            };

            // Create the permit assignment.
            const assignmentResult =
                await permitAssignmentDAO.createPermitAssignment(
                    assignment,
                    connection
                );

            if (!assignmentResult.insertId) {
                throw new AppError(
                    "Failed to create permit assignment",
                    HTTP_STATUS.INTERNAL_SERVER_ERROR
                );
            }

            // Retrieve and return the newly created assignment.
            const assignments =
                await permitAssignmentDAO.getPermitAssignmentsById(
                    assignmentResult.insertId,
                    connection
                );

            if (assignments.length === 0) {
                throw new AppError(
                    "Failed to retrieve newly created permit assignment",
                    HTTP_STATUS.INTERNAL_SERVER_ERROR
                );
            }

            return assignments[0];
        });
    } catch (error) {
        console.error(
            "[permit-request.service][approvePermitRequest] Transaction failed:",
            error instanceof Error ? error.message : error
        );

        throw error;
    }
};

// =============================
//              DENY
// =============================

/**
 * Denies a pending permit request.
 * Restricted to ADMIN and SYSADMIN.
 */
export const denyPermitRequest = async (
    requestId: number,
    actor: PermitRequestActor
): Promise<PermitRequest> => {

    await ensureAdmin(actor);

    const request = await getPermitRequestRecord(requestId);

    ensurePendingRequest(request);

    const deniedStatusId = getRequestStatusId("denied");

    const updateRequest: UpdatePermitRequestRequest = {
        request_id: requestId,
        permit_request_status_code: deniedStatusId
    };

    const result = await permitRequestDAO.updatePermitRequest(
        updateRequest
    );

    if (result.affectedRows === 0) {
        throw new AppError(
            "Failed to deny permit request",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return getPermitRequestRecord(requestId);
};

// =============================
//            WITHDRAW
// =============================

/**
 * Allows a user to withdraw their own pending permit request.
 */
export const withdrawPermitRequest = async (
    requestId: number,
    actor: PermitRequestActor
): Promise<PermitRequest> => {

    const request = await getPermitRequestRecord(requestId);

    // Ensure the request belongs to the authenticated user.
    if (request.user_id !== actor.user_id) {
        throw new AppError(
            "You can only withdraw your own permit requests",
            HTTP_STATUS.FORBIDDEN
        );
    }

    ensurePendingRequest(request);

    const withdrawnStatusId = getRequestStatusId("withdrawn");

    const updateRequest: UpdatePermitRequestRequest = {
        request_id: requestId,
        permit_request_status_code: withdrawnStatusId
    };

    const result = await permitRequestDAO.updatePermitRequest(
        updateRequest
    );

    if (result.affectedRows === 0) {
        throw new AppError(
            "Failed to withdraw permit request",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return getPermitRequestRecord(requestId);
};
