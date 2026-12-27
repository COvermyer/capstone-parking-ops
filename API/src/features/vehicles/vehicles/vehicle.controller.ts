
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.controller.ts
 * Created: 2026-12-26
 */

import { RequestHandler } from "express";

import { asyncHandler } from "../../../middleware/async-handler.middleware";

import * as vehicleService from "./vehicle.service";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

import {
    Vehicle,
    UpdateVehicleRequest,
    VehiclePaginationRequest
} from "./vehicle.model";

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
//              CREATE
// =============================

export const createVehicle: RequestHandler = asyncHandler(
    async (req, res) => {
        const vehicle: Vehicle = req.body;

        const createdVehicle = await vehicleService.createVehicle(vehicle);

        return res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "Vehicle created successfully",
            vehicle: createdVehicle
        });
    }
);

// =============================
//              READ / SEARCH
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
export const getVehicleById: RequestHandler = asyncHandler(
    async (req, res) => {
        const vehicle_id = Number(req.params.vehicle_id);

        if (Number.isNaN(vehicle_id) || vehicle_id <= 0) {
            throw new AppError(
                "Invalid vehicle ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const vehicle = await vehicleService.getVehicleById(vehicle_id);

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
        const user_id = authenticatedRequest.user!.user_id;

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
        const user_id = Number(req.params.user_id);

        if (Number.isNaN(user_id) || user_id <= 0) {
            throw new AppError(
                "Invalid user ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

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
        const vehicle_id = Number(req.params.vehicle_id);

        if (Number.isNaN(vehicle_id) || vehicle_id <= 0) {
            throw new AppError(
                "Invalid vehicle ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const updateRequest: UpdateVehicleRequest = {
            ...req.body,
            vehicle_id
        };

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
        const vehicle_id = Number(req.params.vehicle_id);

        if (Number.isNaN(vehicle_id) || vehicle_id <= 0) {
            throw new AppError(
                "Invalid vehicle ID provided",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        await vehicleService.deleteVehicle(vehicle_id);

        return res.status(HTTP_STATUS.NO_CONTENT).send();
    }
);
