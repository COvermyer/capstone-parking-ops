
/**
 * Author: Caleb Overmyer
 * Filename: permit-request.service.ts
 */

import { PoolConnection } from "mysql";
import { randomInt } from "crypto";

import {
    PermitRequest,
    CreatePermitRequestRequest,
    CreatePermitRequestRecord,
    UpdatePermitRequestRequest,
    PermitRequestPaginationRequest,
    PermitRequestSearchFilters,
    PaginatedPermitRequestResponse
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

import { toPermitRequestResponse } from "./permit-request.mapper";


type Actor = NonNullable<AuthenticatedRequest["user"]>;

export interface ApprovePermitRequestResult {
    permitRequest: PermitRequest;
    permitAssignment: PermitAssignment;
}

/**
 * Validate that an ID is a positive integer.
 */
const validateId = (id: number, fieldName: string): void => {
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(
            `Invalid ${fieldName}.`,
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

/**
 * Ensure the actor has an administrative role.
 * Roles are checked against the database.
 */
const ensureAdmin = async (actor: Actor): Promise<void> => {
    const isAdmin = await authorizationService.hasRoles(
        actor,
        ["ADMIN", "SYSADMIN"]
    );

    if (!isAdmin) {
        throw new AppError(
            "You are not authorized to perform this action.",
            HTTP_STATUS.FORBIDDEN
        );
    }
};


/**
 * Normalize and validate permit request search filters.
 */
const normalizeSearchFilters = (
    request: PermitRequestPaginationRequest
): PermitRequestSearchFilters => {
    const filters: PermitRequestSearchFilters = {};

    if (request.search !== undefined) {
        const search = request.search.trim();

        if (search.length > 100) {
            throw new AppError(
                "Search text cannot exceed 100 characters.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        if (search) {
            filters.search = search;
        }
    }

    const numericFilters: Array<
        keyof Pick<
            PermitRequestSearchFilters,
            | "request_id"
            | "user_id"
            | "vehicle_id"
            | "lot_id"
            | "permit_request_status_code"
        >
    > = [
        "request_id",
        "user_id",
        "vehicle_id",
        "lot_id",
        "permit_request_status_code"
    ];

    for (const field of numericFilters) {
        const value = request[field];

        if (value !== undefined) {
            if (!Number.isSafeInteger(value) || value <= 0) {
                throw new AppError(
                    `Invalid ${field.replace(/_/g, " ")}.`,
                    HTTP_STATUS.BAD_REQUEST
                );
            }

            filters[field] = value;
        }
    }

    if (request.request_date !== undefined) {
        const requestDate = request.request_date.trim();

        if (!/^\d{4}-\d{2}-\d{2}$/.test(requestDate)) {
            throw new AppError(
                "Request date must use YYYY-MM-DD format.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const parsedDate = new Date(`${requestDate}T00:00:00.000Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== requestDate
        ) {
            throw new AppError(
                "Invalid request date.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        filters.request_date = requestDate;
    }

    return filters;
};

/**
 * Search permit requests with pagination.
 *
 * Regular users are restricted to their own requests.
 * ADMIN and SYSADMIN users may search all requests.
 */
export const searchPermitRequests = async (
    request: PermitRequestPaginationRequest,
    actor: Actor
): Promise<PaginatedPermitRequestResponse> => {
    if (!actor?.user_id) {
        throw new AppError(
            "Authentication required.",
            HTTP_STATUS.UNAUTHORIZED
        );
    }

    const page = request.page ?? 1;
    const pageSize = request.pageSize ?? 10;

    if (!Number.isSafeInteger(page) || page < 1) {
        throw new AppError(
            "Page must be a positive integer.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        !Number.isSafeInteger(pageSize) ||
        pageSize < 1 ||
        pageSize > 100
    ) {
        throw new AppError(
            "Page size must be between 1 and 100.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const filters = normalizeSearchFilters(request);

    const isAdmin = await authorizationService.hasRoles(
        actor,
        ["ADMIN", "SYSADMIN"]
    );

    if (!isAdmin) {
        if (
            filters.user_id !== undefined &&
            filters.user_id !== actor.user_id
        ) {
            throw new AppError(
                "You are not authorized to view another user's permit requests.",
                HTTP_STATUS.FORBIDDEN
            );
        }

        // Always restrict non-admin searches to the authenticated user.
        filters.user_id = actor.user_id;
    }

    const result = await permitRequestDAO.searchPermitRequests(
        filters,
        page,
        pageSize
    );

    const totalPages = Math.ceil(result.totalRecords / pageSize);

    return {
        permitRequests: result.permitRequests.map(
            toPermitRequestResponse
        ),
        pagination: {
            page,
            pageSize,
            totalRecords: result.totalRecords,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1 && totalPages > 0
        }
    };
};


/**
 * Retrieve a single permit request or throw 404.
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
            "Permit request not found.",
            HTTP_STATUS.NOT_FOUND
        );
    }

    return requests[0];
};

/**
 * Resolve a permit request status by its message.
 */
const getRequestStatusCode = (status: string): number => {
    try {
        return lookupService.getPermitRequestStatusCodeIdByMessage(status);
    } catch {
        throw new AppError(
            `Permit request status '${status}' is not configured.`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};

/**
 * Resolve a permit assignment status by its message.
 */
const getAssignmentStatusCode = (status: string): number => {
    try {
        return lookupService.getPermitStatusCodeIdByMessage(status);
    } catch {
        throw new AppError(
            `Permit assignment status '${status}' is not configured.`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};

/**
 * Ensure the request is currently pending.
 */
const ensurePendingRequest = (request: PermitRequest): void => {
    const pendingStatus = getRequestStatusCode("pending");

    if (request.permit_request_status_code !== pendingStatus) {
        throw new AppError(
            "Only pending permit requests can be processed.",
            HTTP_STATUS.CONFLICT
        );
    }
};

/**
 * Generate a unique permit barcode.
 *
 * A unique database index on permit_assignments.barcode is still
 * recommended to protect against concurrent barcode generation.
 */
const generatePermitBarcode = async (
    connection?: PoolConnection
): Promise<string> => {
    const currentYear = new Date().getFullYear();

    for (let attempt = 0; attempt < 10; attempt++) {
        const randomNumber = randomInt(0, 100000)
            .toString()
            .padStart(5, "0");

        const barcode = `PER-${currentYear}-${randomNumber}`;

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
        "Unable to generate a unique permit barcode. Please try again.",
        HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
};

/**
 * Create a permit request for the authenticated user.
 *
 * The user ID and initial status are assigned by the backend.
 */
export const createPermitRequest = async (
    request: CreatePermitRequestRequest,
    actor: Actor,
    connection?: PoolConnection
): Promise<PermitRequest> => {
    if (!actor?.user_id) {
        throw new AppError(
            "Authentication required.",
            HTTP_STATUS.UNAUTHORIZED
        );
    }

    validateId(request.lot_id, "lot ID");
    validateId(request.vehicle_id, "vehicle ID");

    const vehicle = await vehicleService.getVehicleById(
        request.vehicle_id
    );

    if (vehicle.user_id !== actor.user_id) {
        throw new AppError(
            "You can only request permits for vehicles assigned to your account.",
            HTTP_STATUS.FORBIDDEN
        );
    }

    const record: CreatePermitRequestRecord = {
        permit_request_status_code: getRequestStatusCode("pending"),
        lot_id: request.lot_id,
        vehicle_id: request.vehicle_id,
        user_id: actor.user_id
    };

    const result = await permitRequestDAO.createPermitRequest(
        record,
        connection
    );

    return await getPermitRequestRecord(result.insertId, connection);
};

/**
 * Retrieve all permit requests.
 * Administrative access only.
 */
export const getAllPermitRequests = async (
    actor: Actor
): Promise<PermitRequest[]> => {
    await ensureAdmin(actor);

    return await permitRequestDAO.getAllPermitRequests();
};

/**
 * Retrieve a permit request by ID.
 * Users may retrieve their own requests; administrators may retrieve any.
 */
export const getPermitRequestById = async (
    requestId: number,
    actor: Actor
): Promise<PermitRequest> => {
    validateId(requestId, "request ID");

    const request = await getPermitRequestRecord(requestId);

    if (
        request.user_id !== actor.user_id &&
        !(await authorizationService.hasRoles(
            actor,
            ["ADMIN", "SYSADMIN"]
        ))
    ) {
        throw new AppError(
            "You are not authorized to view this permit request.",
            HTTP_STATUS.FORBIDDEN
        );
    }

    return request;
};

/**
 * Retrieve permit requests for a specific user.
 * Users may retrieve their own requests; administrators may retrieve any.
 */
export const getPermitRequestsByUserId = async (
    userId: number,
    actor: Actor
): Promise<PermitRequest[]> => {
    validateId(userId, "user ID");

    if (userId !== actor.user_id) {
        await ensureAdmin(actor);
    }

    return await permitRequestDAO.getPermitRequestsByUserId(userId);
};

/**
 * Approve a pending permit request and create its permit assignment.
 *
 * Both operations occur in the same transaction. If assignment creation
 * fails, the request status update is rolled back as well.
 */
export const approvePermitRequest = async (
    requestId: number,
    actor: Actor,
    expirationDate?: string | null,
    connection?: PoolConnection
): Promise<ApprovePermitRequestResult> => {
    await ensureAdmin(actor);
    validateId(requestId, "request ID");

    const approve = async (
        transactionConnection: PoolConnection
    ): Promise<ApprovePermitRequestResult> => {
        const request = await getPermitRequestRecord(
            requestId,
            transactionConnection
        );

        ensurePendingRequest(request);

        const acceptedStatus = getRequestStatusCode("accepted");
        const activeStatus = getAssignmentStatusCode("active");

        const barcode = await generatePermitBarcode(
            transactionConnection
        );

        const updateRequest: UpdatePermitRequestRequest = {
            request_id: requestId,
            permit_request_status_code: acceptedStatus
        };

        await permitRequestDAO.updatePermitRequest(
            updateRequest,
            transactionConnection
        );

        const assignment: CreatePermitAssignmentRequest = {
            barcode,
            vehicle_id: request.vehicle_id,
            user_id: request.user_id,
            lot_id: request.lot_id,
            permit_status_code: activeStatus,
            expiration_date: expirationDate ?? null
        };

        const assignmentResult =
            await permitAssignmentDAO.createPermitAssignment(
                assignment,
                transactionConnection
            );

        const updatedRequest = await getPermitRequestRecord(
            requestId,
            transactionConnection
        );

        const createdAssignments =
            await permitAssignmentDAO.getPermitAssignmentsById(
                assignmentResult.insertId,
                transactionConnection
            );

        if (createdAssignments.length === 0) {
            throw new AppError(
                "The permit assignment could not be retrieved after creation.",
                HTTP_STATUS.INTERNAL_SERVER_ERROR
            );
        }

        return {
            permitRequest: updatedRequest,
            permitAssignment: createdAssignments[0]
        };
    };

    // If the caller supplied a connection, the caller owns its transaction.
    if (connection) {
        return await approve(connection);
    }

    // Otherwise, this service owns the transaction.
    return await transaction(approve);
};

/**
 * Deny a pending permit request.
 */
export const denyPermitRequest = async (
    requestId: number,
    actor: Actor,
    connection?: PoolConnection
): Promise<PermitRequest> => {
    await ensureAdmin(actor);
    validateId(requestId, "request ID");

    const request = await getPermitRequestRecord(
        requestId,
        connection
    );

    ensurePendingRequest(request);

    const updateRequest: UpdatePermitRequestRequest = {
        request_id: requestId,
        permit_request_status_code: getRequestStatusCode("denied")
    };

    await permitRequestDAO.updatePermitRequest(
        updateRequest,
        connection
    );

    return await getPermitRequestRecord(requestId, connection);
};

/**
 * Withdraw the authenticated user's pending permit request.
 */
export const withdrawPermitRequest = async (
    requestId: number,
    actor: Actor,
    connection?: PoolConnection
): Promise<PermitRequest> => {
    if (!actor?.user_id) {
        throw new AppError(
            "Authentication required.",
            HTTP_STATUS.UNAUTHORIZED
        );
    }

    validateId(requestId, "request ID");

    const request = await getPermitRequestRecord(
        requestId,
        connection
    );

    if (request.user_id !== actor.user_id) {
        throw new AppError(
            "You can only withdraw your own permit requests.",
            HTTP_STATUS.FORBIDDEN
        );
    }

    ensurePendingRequest(request);

    const updateRequest: UpdatePermitRequestRequest = {
        request_id: requestId,
        permit_request_status_code: getRequestStatusCode("withdrawn")
    };

    await permitRequestDAO.updatePermitRequest(
        updateRequest,
        connection
    );

    return await getPermitRequestRecord(requestId, connection);
};
