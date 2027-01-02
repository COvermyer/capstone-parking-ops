
/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.service.ts
 * Created: 2026-12-26
 */

import { AuthenticatedRequest } from "../../auth/authenticated-request";

import {
    PermitAssignment,
    PermitAssignmentResponse,
    CreatePermitAssignmentRequest,
    IssuePermitAssignmentRequest,
    UpdatePermitAssignmentRequest,
    PermitAssignmentPaginationRequest,
    PermitAssignmentSearchFilters,
    PaginatedPermitAssignmentResponse
} from "./permit-assignment.model";

import * as permitAssignmentDAO from "./permit-assignment.dao";
import * as lotDAO from "../../permits/lots/lot.dao";
import * as vehicleService from "../../vehicles/vehicles/vehicle.service";
import * as authorizationService from "../../../services/authorization.service";
import * as barcodeService from "../../../services/barcode.service";

import lookupService from "../../lookups/lookup.service";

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
//              VALIDATION
// =============================

/**
 * Validate that an ID is a positive integer.
 */
const validateId = (
    id: number,
    fieldName: string
): void => {
    if (!Number.isSafeInteger(id) || id <= 0) {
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

/**
 * Validate a permit barcode.
 */
const validateBarcode = (barcode: string): void => {
    if (
        typeof barcode !== "string" ||
        barcode.trim().length === 0 ||
        barcode.trim().length > 100
    ) {
        throw new AppError(
            "Invalid permit barcode.",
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
//      EXPIRATION HANDLING
// =============================

/**
 * Get a date as YYYY-MM-DD.
 *
 * Supports JavaScript Date objects and date strings returned by MySQL.
 */
const toDateOnlyString = (
    value: string | Date
): string | null => {
    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) {
            return null;
        }

        const year = value.getFullYear();
        const month = String(value.getMonth() + 1).padStart(2, "0");
        const day = String(value.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    if (typeof value === "string") {
        const dateOnly = value.slice(0, 10);

        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
            return null;
        }

        return dateOnly;
    }

    return null;
};

/**
 * Get the current local date in YYYY-MM-DD format.
 */
const getCurrentDate = (): string => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

/**
 * Apply the expiration rule to a permit assignment returned by a GET.
 *
 * Active, Lost, and Suspended permits become Expired in the response
 * when the current date is after their expiration date.
 *
 * Stolen permits retain their Stolen status for investigative purposes.
 * Revoked and already Expired permits remain unchanged.
 *
 * This does not update the database.
 */
const applyExpirationStatus = <
    T extends {
        permit_status_code: number;
        expiration_date: string | Date | null;
    }
>(
    assignment: T
): T => {
    if (!assignment.expiration_date) {
        return assignment;
    }

    const expirationDate = toDateOnlyString(
        assignment.expiration_date
    );

    if (!expirationDate) {
        return assignment;
    }

    const currentDate = getCurrentDate();

    // The permit remains valid through its expiration date.
    if (currentDate <= expirationDate) {
        return assignment;
    }

    const currentStatus = lookupService.getPermitStatusCode(
        assignment.permit_status_code
    );

    if (!currentStatus) {
        return assignment;
    }

    const normalizedStatus = currentStatus.trim().toLowerCase();

    const statusesThatCanExpire = [
        "active",
        "lost",
        "suspended"
    ];

    if (!statusesThatCanExpire.includes(normalizedStatus)) {
        return assignment;
    }

    let expiredStatusId: number;

    try {
        expiredStatusId =
            lookupService.getPermitStatusCodeIdByMessage("expired");
    } catch {
        throw new AppError(
            "Unable to retrieve the expired permit status.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    const expiredStatusLabel =
        lookupService.getPermitStatusCode(expiredStatusId) ?? "Expired";

    return {
        ...assignment,
        permit_status_code: expiredStatusId,
        ...("permit_status" in assignment
            ? { permit_status: expiredStatusLabel }
            : {})
    } as T;
};

/**
 * Apply expiration handling to a collection of assignments.
 */
const applyExpirationStatusToMany = <
    T extends {
        permit_status_code: number;
        expiration_date: string | Date | null;
    }
>(
    assignments: T[]
): T[] => {
    return assignments.map(applyExpirationStatus);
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
): Promise<PermitAssignmentResponse> => {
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

    const barcode = await barcodeService.generateBarcode("PER");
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
        await permitAssignmentDAO.getPermitAssignmentResponseById(
            result.insertId
        );

    if (assignments.length === 0) {
        throw new AppError(
            "Permit was issued but could not be retrieved.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return toPermitAssignmentResponse(assignments[0]);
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

    const permitAssignments = applyExpirationStatusToMany(
        result.permitAssignments.map(toPermitAssignmentResponse)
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

    const assignments =
        await permitAssignmentDAO.getAllPermitAssignments();

    return applyExpirationStatusToMany(assignments);
};

/**
 * Retrieve a permit assignment by ID.
 *
 * ADMIN / SYSADMIN only.
 */
export const getPermitAssignmentById = async (
    permitId: number,
    actor: Actor
): Promise<PermitAssignmentResponse> => {
    await ensureAdmin(actor);

    validateId(permitId, "permit ID");

    const assignments =
        await permitAssignmentDAO.getPermitAssignmentResponseById(
            permitId
        );

    if (assignments.length === 0) {
        throw new AppError(
            "Permit assignment not found.",
            HTTP_STATUS.NOT_FOUND
        );
    }

    const assignment = toPermitAssignmentResponse(assignments[0]);

    return applyExpirationStatus(assignment);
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
): Promise<PermitAssignmentResponse[]> => {
    validateId(userId, "user ID");

    if (userId !== actor.user_id) {
        await ensureAdmin(actor);
    }

    const assignments =
        await permitAssignmentDAO.getPermitAssignmentResponsesByUserId(
            userId
        );

    return applyExpirationStatusToMany(
        assignments.map(toPermitAssignmentResponse)
    );
};

/**
 * Retrieve permit assignments belonging to the authenticated user.
 */
export const getMyPermitAssignments = async (
    actor: Actor
): Promise<PermitAssignmentResponse[]> => {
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


// =============================
//              UPDATE
// =============================

/**
 * Update an existing permit assignment.
 *
 * ADMIN / SYSADMIN only.
 *
 * If an Expired permit's expiration date is moved to today or a future
 * date, it is automatically reactivated unless a status was explicitly
 * supplied as part of the update.
 */
export const updatePermitAssignment = async (
    request: UpdatePermitAssignmentRequest,
    actor: Actor
): Promise<PermitAssignmentResponse> => {
    await ensureAdmin(actor);

    validateId(request.permit_id, "permit ID");

    const existingAssignments =
        await permitAssignmentDAO.getPermitAssignmentsById(
            request.permit_id
        );

    if (existingAssignments.length === 0) {
        throw new AppError(
            "Permit assignment not found.",
            HTTP_STATUS.NOT_FOUND
        );
    }

    const existingAssignment = existingAssignments[0];

    const updateFields = Object.keys(request).filter(
        key => key !== "permit_id"
    );

    if (updateFields.length === 0) {
        throw new AppError(
            "At least one field must be provided for update.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (request.barcode !== undefined) {
        validateBarcode(request.barcode);
    }

    if (request.vehicle_id !== undefined) {
        validateId(request.vehicle_id, "vehicle ID");
    }

    if (request.user_id !== undefined) {
        validateId(request.user_id, "user ID");
    }

    if (request.lot_id !== undefined) {
        validateId(request.lot_id, "lot ID");
        await validateLot(request.lot_id);
    }

    if (request.permit_status_code !== undefined) {
        validateId(request.permit_status_code, "permit status code");
    }

    if (request.expiration_date !== undefined) {
        validateExpirationDate(request.expiration_date);
    }

    // Validate ownership using the resulting user and vehicle values.
    const resultingUserId = request.user_id ?? existingAssignment.user_id;
    const resultingVehicleId = request.vehicle_id ?? existingAssignment.vehicle_id;

    if (
        request.user_id !== undefined ||
        request.vehicle_id !== undefined
    ) {
        await validateVehicleOwnership(
            resultingVehicleId,
            resultingUserId
        );
    }

    // Automatically reactivate a permit when its expiration date is
    // extended to today or a future date.
    //
    // The frontend may submit Expired because GET responses calculate
    // effective expiration status without updating the database.
    const updateRequest: UpdatePermitAssignmentRequest = {
        ...request
    };

    if (
        request.expiration_date !== undefined &&
        request.expiration_date !== null
    ) {
        const newExpirationDate = toDateOnlyString(
            request.expiration_date
        );

        const requestedStatusCode =
            request.permit_status_code ??
            existingAssignment.permit_status_code;

        const requestedStatus = lookupService.getPermitStatusCode(
            requestedStatusCode
        );

        const normalizedStatus = requestedStatus?.trim().toLowerCase();

        if (
            normalizedStatus === "expired" &&
            newExpirationDate &&
            newExpirationDate >= getCurrentDate()
        ) {
            updateRequest.permit_status_code = getActivePermitStatusId();
        }
    }

    await permitAssignmentDAO.updatePermitAssignment(updateRequest);

    const updatedAssignments =
        await permitAssignmentDAO.getPermitAssignmentResponseById(
            request.permit_id
        );

    if (updatedAssignments.length === 0) {
        throw new AppError(
            "Permit assignment was updated but could not be retrieved.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return toPermitAssignmentResponse(updatedAssignments[0]);
};
