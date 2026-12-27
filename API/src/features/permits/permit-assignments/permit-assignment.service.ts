
/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.service.ts
 * Created: 2026-12-26
 */

import { randomInt } from "crypto";

import { AuthenticatedRequest } from "../../auth/authenticated-request";

import {
    PermitAssignment,
    CreatePermitAssignmentRequest,
    IssuePermitAssignmentRequest,
    PermitAssignmentPaginationRequest,
    PermitAssignmentSearchFilters,
    PaginatedPermitAssignmentResponse
} from "./permit-assignment.model";

import * as permitAssignmentDAO from "./permit-assignment.dao";
import * as lotDAO from "../../permits/lots/lot.dao";
import * as vehicleService from "../../vehicles/vehicles/vehicle.service";
import * as authorizationService from "../../../services/authorization.service";

import lookupService from "../../../services/lookup.service";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

import {
    toPermitAssignmentResponse
} from "./permit-assignment.mapper";

type Actor = NonNullable<AuthenticatedRequest["user"]>;

// =============================
//          AUTHORIZATION
// =============================

/**
 * Ensure the requesting user has administrator privileges.
 * Roles are checked against the database.
 */
const ensureAdmin = async (actor: Actor): Promise<void> => {
    const authorized = await authorizationService.hasRoles(
        actor,
        ["ADMIN", "SYSADMIN"]
    );

    if (!authorized) {
        throw new AppError(
            "You are not authorized to manage permit assignments.",
            HTTP_STATUS.FORBIDDEN
        );
    }
};

// =============================
//          VALIDATION
// =============================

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
 * Ensure the specified lot exists.
 */
const validateLot = async (lotId: number): Promise<void> => {
    const lots = await lotDAO.getLotsById(lotId);

    if (lots.length === 0) {
        throw new AppError(
            "The specified parking lot does not exist.",
            HTTP_STATUS.NOT_FOUND
        );
    }
};

/**
 * Ensure the vehicle exists and is assigned to the specified user.
 */
const validateVehicleOwnership = async (
    vehicleId: number,
    userId: number
): Promise<void> => {
    const vehicle = await vehicleService.getVehicleById(vehicleId);

    if (vehicle.user_id === null || vehicle.user_id !== userId) {
        throw new AppError(
            "The specified vehicle is not assigned to the selected user.",
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

/**
 * Validate an optional expiration date.
 */
const validateExpirationDate = (
    expirationDate?: string | null
): void => {
    if (expirationDate === undefined || expirationDate === null) {
        return;
    }

    if (
        typeof expirationDate !== "string" ||
        Number.isNaN(Date.parse(expirationDate))
    ) {
        throw new AppError(
            "Invalid permit expiration date.",
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

// =============================
//       LOOKUP HELPERS
// =============================

/**
 * Retrieve the assignment status ID for active permits.
 */
const getActivePermitStatusId = (): number => {
    try {
        return lookupService.getPermitStatusCodeIdByMessage("active");
    } catch {
        throw new AppError(
            "Unable to retrieve the active permit status.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};

// =============================
//       BARCODE GENERATION
// =============================

/**
 * Generate a unique permit barcode.
 *
 * Format: PER-YYYY-XXXXX
 *
 * A unique database index on barcode is recommended to protect
 * against concurrent barcode generation.
 */
const generatePermitBarcode = async (): Promise<string> => {
    const currentYear = new Date().getFullYear();

    for (let attempt = 0; attempt < 10; attempt++) {
        const barcodeNumber = randomInt(0, 100000)
            .toString()
            .padStart(5, "0");

        const barcode = `PER-${currentYear}-${barcodeNumber}`;

        const existing =
            await permitAssignmentDAO.getPermitAssignmentByBarcode(
                barcode
            );

        if (existing.length === 0) {
            return barcode;
        }
    }

    throw new AppError(
        "Unable to generate a unique permit barcode.",
        HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
};

// =============================
//              CREATE
// =============================

/**
 * Directly issue a permit to a user without requiring a permit request.
 *
 * ADMIN / SYSADMIN only.
 */
export const issuePermitAssignment = async (
    request: IssuePermitAssignmentRequest,
    actor: Actor
): Promise<PermitAssignment> => {
    await ensureAdmin(actor);

    validateId(request.user_id, "user ID");
    validateId(request.vehicle_id, "vehicle ID");
    validateId(request.lot_id, "lot ID");

    validateExpirationDate(request.expiration_date);

    await validateLot(request.lot_id);

    await validateVehicleOwnership(
        request.vehicle_id,
        request.user_id
    );

    const barcode = await generatePermitBarcode();
    const activeStatusId = getActivePermitStatusId();

    const assignmentRecord: CreatePermitAssignmentRequest = {
        barcode,
        vehicle_id: request.vehicle_id,
        user_id: request.user_id,
        lot_id: request.lot_id,
        permit_status_code: activeStatusId,
        expiration_date: request.expiration_date ?? null
    };

    const result = await permitAssignmentDAO.createPermitAssignment(
        assignmentRecord
    );

    if (!result.insertId) {
        throw new AppError(
            "Failed to issue permit assignment.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    const assignments =
        await permitAssignmentDAO.getPermitAssignmentsById(
            result.insertId
        );

    if (assignments.length === 0) {
        throw new AppError(
            "Permit was issued but could not be retrieved.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return assignments[0];
};

// =============================
//              READ
// =============================


/**
 * Normalize and validate permit assignment search filters.
 */
const normalizeSearchFilters = (
    filters: PermitAssignmentSearchFilters
): PermitAssignmentSearchFilters => {
    const normalized = Object.fromEntries(
        Object.entries(filters)
            .map(([key, value]) => [
                key,
                typeof value === "string" ? value.trim() : value
            ])
            .filter(([, value]) =>
                value !== undefined && value !== ""
            )
    ) as PermitAssignmentSearchFilters;

    const textFields: (keyof PermitAssignmentSearchFilters)[] = [
        "search",
        "barcode",
        "expiration_date"
    ];

    for (const field of textFields) {
        const value = normalized[field];

        if (typeof value === "string" && value.length > 100) {
            throw new AppError(
                `${field} cannot exceed 100 characters.`,
                HTTP_STATUS.BAD_REQUEST
            );
        }
    }

    const numericFields: (keyof PermitAssignmentSearchFilters)[] = [
        "permit_id",
        "user_id",
        "vehicle_id",
        "lot_id",
        "permit_status_code"
    ];

    for (const field of numericFields) {
        const value = normalized[field];

        if (
            value !== undefined &&
            (
                typeof value !== "number" ||
                !Number.isSafeInteger(value) ||
                value <= 0
            )
        ) {
            throw new AppError(
                `Invalid ${field} filter.`,
                HTTP_STATUS.BAD_REQUEST
            );
        }
    }

    if (
        normalized.expiration_date !== undefined &&
        !/^\d{4}-\d{2}-\d{2}$/.test(normalized.expiration_date)
    ) {
        throw new AppError(
            "Expiration date must use YYYY-MM-DD format.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return normalized;
};

/**
 * Search permit assignments with pagination.
 *
 * ADMIN / SYSADMIN can search all assignments.
 * Regular users are restricted to their own assignments.
 */
export const searchPermitAssignments = async (
    request: PermitAssignmentPaginationRequest,
    actor: Actor
): Promise<PaginatedPermitAssignmentResponse> => {
    const page = request.page ?? 1;
    const pageSize = request.pageSize ?? 10;

    if (!Number.isInteger(page) || page < 1) {
        throw new AppError(
            "Page must be a positive integer.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        !Number.isInteger(pageSize) ||
        pageSize < 1 ||
        pageSize > 100
    ) {
        throw new AppError(
            "Page size must be between 1 and 100.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const {
        page: _page,
        pageSize: _pageSize,
        ...rawFilters
    } = request;

    const filters = normalizeSearchFilters(rawFilters);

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
                "You are not authorized to view another user's permit assignments.",
                HTTP_STATUS.FORBIDDEN
            );
        }

        filters.user_id = actor.user_id;
    }

    const result = await permitAssignmentDAO.searchPermitAssignments(
        filters,
        page,
        pageSize
    );

    const permitAssignments = result.permitAssignments.map(
        toPermitAssignmentResponse
    );

    const totalPages = Math.ceil(result.totalRecords / pageSize);

    return {
        permitAssignments,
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


/**
 * Retrieve all permit assignments.
 *
 * ADMIN / SYSADMIN only.
 */
export const getAllPermitAssignments = async (
    actor: Actor
): Promise<PermitAssignment[]> => {
    await ensureAdmin(actor);

    return await permitAssignmentDAO.getAllPermitAssignments();
};

/**
 * Retrieve a permit assignment by ID.
 *
 * ADMIN / SYSADMIN only.
 */
export const getPermitAssignmentById = async (
    permitId: number,
    actor: Actor
): Promise<PermitAssignment> => {
    await ensureAdmin(actor);

    validateId(permitId, "permit ID");

    const assignments =
        await permitAssignmentDAO.getPermitAssignmentsById(permitId);

    if (assignments.length === 0) {
        throw new AppError(
            "Permit assignment not found.",
            HTTP_STATUS.NOT_FOUND
        );
    }

    return assignments[0];
};

/**
 * Retrieve permit assignments belonging to a specific user.
 *
 * Users may retrieve their own assignments.
 * ADMIN / SYSADMIN may retrieve any user's assignments.
 *
 * Returns an empty array when no assignments exist.
 */
export const getPermitAssignmentsByUserId = async (
    userId: number,
    actor: Actor
): Promise<PermitAssignment[]> => {
    validateId(userId, "user ID");

    if (userId !== actor.user_id) {
        await ensureAdmin(actor);
    }

    return await permitAssignmentDAO.getPermitAssignmentsByUserId(
        userId
    );
};

/**
 * Retrieve permit assignments belonging to the authenticated user.
 */
export const getMyPermitAssignments = async (
    actor: Actor
): Promise<PermitAssignment[]> => {
    if (!actor?.user_id) {
        throw new AppError(
            "Authentication required.",
            HTTP_STATUS.UNAUTHORIZED
        );
    }

    return await getPermitAssignmentsByUserId(
        actor.user_id,
        actor
    );
};
