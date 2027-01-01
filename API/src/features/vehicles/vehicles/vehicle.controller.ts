/**
 * Author: Caleb Overmyer
 * Filename: vehicle.controller.ts
 * Created: 2026-12-26
 */

import { RequestHandler } from "express";

import { asyncHandler } from "../../../middleware/async-handler.middleware";

import * as vehicleService from "./vehicle.service";
import * as AuthorizationService from "../../../services/authorization.service";

import {
    CreateVehicleRequest,
    UpdateVehicleRequest,
    VehiclePaginationRequest
} from "./vehicle.model";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

import { AuthenticatedRequest } from "../../auth/authenticated-request";

// =============================
//          QUERY HELPERS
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
//       REQUEST HELPERS
// =============================

const getVehicleId = (value: string): number => {
    const vehicle_id = Number(value);

    if (
        !Number.isSafeInteger(vehicle_id) ||
        vehicle_id <= 0
    ) {
        throw new AppError(
            "Invalid vehicle ID provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return vehicle_id;
};

const getRequestBody = (
    body: unknown
): Record<string, unknown> => {
    if (
        body === null ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        throw new AppError(
            "A valid request body must be provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return body as Record<string, unknown>;
};

const validateUpdateRequest = (
    body: Record<string, unknown>
): void => {
    const allowedFields = [
        "user_id",
        "color",
        "year",
        "make",
        "state_abbreviation",
        "plate_number",
        "vin"
    ];

    const unknownFields = Object.keys(body).filter(
        field => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
        throw new AppError(
            `Invalid vehicle update field: ${unknownFields.join(", ")}`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        body.user_id !== undefined &&
        body.user_id !== null &&
        (
            typeof body.user_id !== "number" ||
            !Number.isSafeInteger(body.user_id) ||
            body.user_id <= 0
        )
    ) {
        throw new AppError(
            "Invalid user ID provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        body.color !== undefined &&
        (typeof body.color !== "string" || !body.color.trim())
    ) {
        throw new AppError(
            "A valid vehicle color must be provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        body.make !== undefined &&
        (typeof body.make !== "string" || !body.make.trim())
    ) {
        throw new AppError(
            "A valid vehicle make must be provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        body.state_abbreviation !== undefined &&
        (
            typeof body.state_abbreviation !== "string" ||
            !body.state_abbreviation.trim()
        )
    ) {
        throw new AppError(
            "A valid state abbreviation must be provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        body.plate_number !== undefined &&
        (typeof body.plate_number !== "string" || !body.plate_number.trim())
    ) {
        throw new AppError(
            "A valid plate number must be provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        body.year !== undefined &&
        (
            typeof body.year !== "number" ||
            !Number.isSafeInteger(body.year) ||
            body.year <= 0
        )
    ) {
        throw new AppError(
            "A valid vehicle year must be provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        body.vin !== undefined &&
        body.vin !== null &&
        typeof body.vin !== "string"
    ) {
        throw new AppError(
            "A valid VIN must be provided",
            HTTP_STATUS.BAD_REQUEST
        );
    }
};

// =============================
//              CREATE
// =============================

export const createVehicle: RequestHandler = asyncHandler(
    async (req, res) => {
        const authenticatedRequest = req as AuthenticatedRequest;

        if (!authenticatedRequest.user) {
            throw new AppError(
                "Unauthorized or invalid credentials",
                HTTP_STATUS.UNAUTHORIZED
            );
        }

        const request = getRequestBody(req.body) as unknown as CreateVehicleRequest;

        // Check the user's current database-assigned roles.
        const canAssignVehicleToAnotherUser =
            await AuthorizationService.hasRoles(
                authenticatedRequest.user,
                ["ADMIN", "SYSADMIN"]
            );

        // Regular users can only create vehicles for themselves.
        // ADMIN and SYSADMIN can use the submitted user_id.
        const vehicleRequest: CreateVehicleRequest = {
            ...request,
            user_id: canAssignVehicleToAnotherUser
                ? request.user_id
                : authenticatedRequest.user.user_id
        };

        const createdVehicle =
            await vehicleService.createVehicle(vehicleRequest);

        return res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "Vehicle created successfully",
            vehicle: createdVehicle
        });
    }
);

// =============================
//          READ / SEARCH
// =============================

// Retrieve all vehicles or search vehicles with pagination.
export const getAllVehicles: RequestHandler = asyncHandler(
    async (req, res) => {
        const hasSearchParameters = Object.keys(req.query).length > 0;

        // Preserve the original unfiltered response.
        if (!hasSearchParameters) {
            const vehicles = await vehicleService.getAllVehicles();

            return res.json({
                success: true,
                vehicles
            });
        }

        const searchRequest: VehiclePaginationRequest = {
            page: getQueryInteger(req.query.page, "page"),
            pageSize: getQueryInteger(req.query.pageSize, "pageSize"),

            search: getQueryString(req.query.search, "search"),
            plate_number: getQueryString(
                req.query.plate_number,
                "plate_number"
            ),
            vin: getQueryString(req.query.vin, "vin"),
            make: getQueryString(req.query.make, "make"),
            color: getQueryString(req.query.color, "color"),
            state: getQueryString(req.query.state, "state"),

            user_id: getQueryInteger(req.query.user_id, "user_id"),
            year: getQueryInteger(req.query.year, "year")
        };

        const result = await vehicleService.searchVehicles(searchRequest);

        return res.json({
            success: true,
            ...result
        });
    }
);

// Retrieve a vehicle by ID.
// Regular users may only retrieve vehicles assigned to themselves.
export const getVehicleById: RequestHandler = asyncHandler(
    async (req, res) => {
        const authenticatedRequest = req as AuthenticatedRequest;

        if (!authenticatedRequest.user) {
            throw new AppError(
                "Unauthorized or invalid credentials",
                HTTP_STATUS.UNAUTHORIZED
            );
        }

        const vehicle_id = getVehicleId(req.params.vehicle_id as string);

        const vehicle = await vehicleService.getVehicleById(vehicle_id);

        const isAdmin = await AuthorizationService.hasRoles(
            authenticatedRequest.user,
            ["ADMIN", "SYSADMIN"]
        );

        if (
            !isAdmin &&
            vehicle.user_id !== authenticatedRequest.user.user_id
        ) {
            throw new AppError(
                "You are not authorized to access this vehicle",
                HTTP_STATUS.FORBIDDEN
            );
        }

        return res.json({
            success: true,
            vehicle
        });
    }
);

// Retrieve vehicles belonging to the authenticated user.
export const getMyVehicles: RequestHandler = asyncHandler(
    async (req, res) => {
        const authenticatedRequest = req as AuthenticatedRequest;

        if (!authenticatedRequest.user) {
            throw new AppError(
                "Unauthorized or invalid credentials",
                HTTP_STATUS.UNAUTHORIZED
            );
        }

        const user_id = authenticatedRequest.user.user_id;

        const vehicles = await vehicleService.getVehiclesByUserId(user_id);

        return res.json({
            success: true,
            vehicles
        });
    }
);

// Retrieve vehicles by user ID.
export const getVehiclesByUserId: RequestHandler = asyncHandler(
    async (req, res) => {
        const user_id = getVehicleId(req.params.user_id as string);

        const vehicles = await vehicleService.getVehiclesByUserId(user_id);

        return res.json({
            success: true,
            vehicles
        });
    }
);

// Retrieve vehicles by license plate.
export const getVehiclesByPlate: RequestHandler = asyncHandler(
    async (req, res) => {
        const plate_number = (req.params.plate_number as string)?.trim();

        if (!plate_number) {
            throw new AppError(
                "A plate number must be provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const vehicles = await vehicleService.getVehiclesByPlate(
            plate_number
        );

        return res.json({
            success: true,
            vehicles
        });
    }
);

// Retrieve vehicles by VIN.
export const getVehiclesByVin: RequestHandler = asyncHandler(
    async (req, res) => {
        const vin = (req.params.vin as string)?.trim();

        if (!vin) {
            throw new AppError(
                "A VIN must be provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const vehicles = await vehicleService.getVehiclesByVin(vin);

        return res.json({
            success: true,
            vehicles
        });
    }
);

// =============================
//              UPDATE
// =============================

export const updateVehicle: RequestHandler = asyncHandler(
    async (req, res) => {
        const authenticatedRequest = req as AuthenticatedRequest;

        if (!authenticatedRequest.user) {
            throw new AppError(
                "Unauthorized or invalid credentials",
                HTTP_STATUS.UNAUTHORIZED
            );
        }

        const vehicle_id = getVehicleId(req.params.vehicle_id as string);

        // Retrieve the existing vehicle before applying any changes.
        const existingVehicle = await vehicleService.getVehicleById(
            vehicle_id
        );

        // Check current database-assigned roles.
        const isAdmin = await AuthorizationService.hasRoles(
            authenticatedRequest.user,
            ["ADMIN", "SYSADMIN"]
        );

        // Regular users may only edit vehicles assigned to themselves.
        if (
            !isAdmin &&
            existingVehicle.user_id !== authenticatedRequest.user.user_id
        ) {
            throw new AppError(
                "You are not authorized to update this vehicle",
                HTTP_STATUS.FORBIDDEN
            );
        }

        const body = getRequestBody(req.body);

        validateUpdateRequest(body);

        // Regular users cannot change vehicle ownership.
        // This also rejects attempts to submit user_id with the
        // same value as their own ID.
        if (!isAdmin && Object.prototype.hasOwnProperty.call(body, "user_id")) {
            throw new AppError(
                "You are not authorized to change vehicle ownership",
                HTTP_STATUS.FORBIDDEN
            );
        }

        // Explicitly construct the update request rather than spreading
        // arbitrary request-body properties into the service.
        const updateRequest: UpdateVehicleRequest = {
            vehicle_id
        };

        if (isAdmin && Object.prototype.hasOwnProperty.call(body, "user_id")) {
            updateRequest.user_id = body.user_id as number | null;
        }

        if (body.color !== undefined) {
            updateRequest.color = (body.color as string).trim();
        }

        if (body.year !== undefined) {
            updateRequest.year = body.year as number;
        }

        if (body.make !== undefined) {
            updateRequest.make = (body.make as string).trim();
        }

        if (body.state_abbreviation !== undefined) {
            updateRequest.state_abbreviation =
                (body.state_abbreviation as string).trim();
        }

        if (body.plate_number !== undefined) {
            updateRequest.plate_number =
                (body.plate_number as string).trim();
        }

        if (body.vin !== undefined) {
            updateRequest.vin =
                body.vin === null
                    ? null
                    : (body.vin as string).trim();
        }

        const updatedVehicle = await vehicleService.updateVehicle(
            updateRequest
        );

        return res.json({
            success: true,
            message: "Vehicle updated successfully",
            vehicle: updatedVehicle
        });
    }
);

// =============================
//              DELETE
// =============================

export const deleteVehicle: RequestHandler = asyncHandler(
    async (req, res) => {
        const authenticatedRequest = req as AuthenticatedRequest;

        if (!authenticatedRequest.user) {
            throw new AppError(
                "Unauthorized or invalid credentials",
                HTTP_STATUS.UNAUTHORIZED
            );
        }

        // Deletion is an administrative operation.
        const canDeleteVehicles = await AuthorizationService.hasRoles(
            authenticatedRequest.user,
            ["ADMIN", "SYSADMIN"]
        );

        if (!canDeleteVehicles) {
            throw new AppError(
                "You are not authorized to delete vehicles",
                HTTP_STATUS.FORBIDDEN
            );
        }

        const vehicle_id = getVehicleId(req.params.vehicle_id as string);

        await vehicleService.deleteVehicle(vehicle_id);

        return res.status(HTTP_STATUS.NO_CONTENT).send();
    }
);