/**
 * Author: Caleb Overmyer
 * Filename: vehicle.service.ts
 * Created: 2026-12-26
 */

import {
    VehicleWithUser,
    VehicleResponse,
    UpdateVehicleRequest,
    CreateVehicleRequest,
    VehicleSearchFilters,
    VehiclePaginationRequest,
    PaginatedVehicleResponse
} from "./vehicle.model";

import * as vehicleMapper from "./vehicle.mapper";
import * as vehicleDAO from "./vehicle.dao";

import lookupService from "../../lookups/lookup.service";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

// =============================
//              CREATE
// =============================

export const createVehicle = async (
    request: CreateVehicleRequest
): Promise<VehicleResponse> => {
    const vehicle = vehicleMapper.toVehicleCreateRecord(request);

    const result = await vehicleDAO.createVehicle(vehicle);

    if (!result.insertId) {
        throw new AppError(
            "Failed to create vehicle",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return getVehicleById(result.insertId);
};

// =============================
//              READ
// =============================

export const getAllVehicles = async (): Promise<VehicleResponse[]> => {
    const vehicles: VehicleWithUser[] =
        await vehicleDAO.getAllVehicles();

    return vehicles.map(vehicleMapper.toVehicleResponse);
};

export const getVehicleById = async (
    vehicle_id: number
): Promise<VehicleResponse> => {
    const vehicle: VehicleWithUser | undefined =
        (await vehicleDAO.getVehiclesById(vehicle_id))[0];

    if (!vehicle) {
        throw new AppError(
            `Vehicle with ID ${vehicle_id} not found`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return vehicleMapper.toVehicleResponse(vehicle);
};

export const getVehiclesByUserId = async (
    user_id: number
): Promise<VehicleResponse[]> => {
    const vehicles: VehicleWithUser[] =
        await vehicleDAO.getVehiclesByUserId(user_id);

    return vehicles.map(vehicleMapper.toVehicleResponse);
};

export const getVehiclesByPlate = async (
    plate_number: string
): Promise<VehicleResponse[]> => {
    const vehicles: VehicleWithUser[] =
        await vehicleDAO.getVehiclesByPlate(plate_number);

    return vehicles.map(vehicleMapper.toVehicleResponse);
};

export const getVehiclesByVin = async (
    vin: string
): Promise<VehicleResponse[]> => {
    const vehicles: VehicleWithUser[] =
        await vehicleDAO.getVehiclesByVin(vin);

    return vehicles.map(vehicleMapper.toVehicleResponse);
};

// =============================
//          SEARCH / PAGINATION
// =============================

const normalizeFilters = (
    filters: VehicleSearchFilters
): VehicleSearchFilters => {
    const normalizedFilters = Object.fromEntries(
        Object.entries(filters)
            .map(([key, value]) => [
                key,
                typeof value === "string" ? value.trim() : value
            ])
            .filter(([, value]) =>
                value !== undefined && value !== ""
            )
    ) as VehicleSearchFilters;

    // Limit general and individual text filters.
    const textFields: (keyof VehicleSearchFilters)[] = [
        "search",
        "plate_number",
        "vin",
        "make",
        "color",
        "state"
    ];

    for (const field of textFields) {
        const value = normalizedFilters[field];

        if (typeof value === "string" && value.length > 100) {
            throw new AppError(
                `${field} cannot exceed 100 characters`,
                HTTP_STATUS.BAD_REQUEST
            );
        }
    }

    if (
        normalizedFilters.user_id !== undefined &&
        (!Number.isSafeInteger(normalizedFilters.user_id) ||
            normalizedFilters.user_id <= 0)
    ) {
        throw new AppError(
            "Invalid user_id filter",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        normalizedFilters.year !== undefined &&
        (!Number.isInteger(normalizedFilters.year) ||
            normalizedFilters.year <= 0)
    ) {
        throw new AppError(
            "Invalid year filter",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return normalizedFilters;
};

const getMatchingLookupIds = (
    searchValue: string | undefined,
    lookupValues: Map<number, string>
): number[] => {
    if (!searchValue) {
        return [];
    }

    const normalizedSearch = searchValue.toLowerCase();

    return Array.from(lookupValues.entries())
        .filter(([, value]) =>
            value.toLowerCase().includes(normalizedSearch)
        )
        .map(([id]) => id);
};

const getMatchingStateIds = (
    searchValue: string | undefined
): number[] => {
    if (!searchValue) {
        return [];
    }

    const normalizedSearch = searchValue.toLowerCase();

    return Array.from(lookupService.getAllStateCodes().entries())
        .filter(([, state]) =>
            state[0].toLowerCase().includes(normalizedSearch)
        )
        .map(([id]) => id);
};

export const searchVehicles = async (
    request: VehiclePaginationRequest
): Promise<PaginatedVehicleResponse> => {
    const {
        page = 1,
        pageSize = 10,
        ...rawFilters
    } = request;

    if (!Number.isInteger(page) || page < 1) {
        throw new AppError(
            "Page must be a positive integer",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    if (
        !Number.isInteger(pageSize) ||
        pageSize < 1 ||
        pageSize > 100
    ) {
        throw new AppError(
            "Page size must be between 1 and 100",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const filters = normalizeFilters(rawFilters);

    const makeCodes = lookupService.getAllMakeCodes();
    const colorCodes = lookupService.getAllColorCodes();

    // Resolve individual filters and general search into lookup IDs.
    const lookupIds = {
        searchMakeIds: filters.search
            ? getMatchingLookupIds(filters.search, makeCodes)
            : [],

        searchColorIds: filters.search
            ? getMatchingLookupIds(filters.search, colorCodes)
            : [],

        searchStateIds: filters.search
            ? getMatchingStateIds(filters.search)
            : [],

        makeIds: filters.make
            ? getMatchingLookupIds(filters.make, makeCodes)
            : [],

        colorIds: filters.color
            ? getMatchingLookupIds(filters.color, colorCodes)
            : [],

        stateIds: filters.state
            ? getMatchingStateIds(filters.state)
            : []
    };

    const result = await vehicleDAO.searchVehicles(
        filters,
        lookupIds,
        page,
        pageSize
    );

    const totalPages = Math.ceil(
        result.totalRecords / pageSize
    );

    return {
        vehicles: result.vehicles.map(
            vehicleMapper.toVehicleResponse
        ),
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

// =============================
//              UPDATE
// =============================

export const updateVehicle = async (
    updateRequest: UpdateVehicleRequest
): Promise<VehicleResponse> => {
    const { vehicle_id } = updateRequest;

    // Confirm the vehicle exists before attempting an update.
    await getVehicleById(vehicle_id);

    // Convert readable lookup values into database IDs.
    const updateRecord = vehicleMapper.toVehicleUpdateRecord(
        updateRequest
    );

    const updateFields = Object.keys(updateRecord).filter(
        key => key !== "vehicle_id"
    );

    if (updateFields.length === 0) {
        throw new AppError(
            "No vehicle fields provided for update",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    await vehicleDAO.updateVehicle(updateRecord);

    return getVehicleById(vehicle_id);
};

// =============================
//              DELETE
// =============================

export const deleteVehicle = async (
    vehicle_id: number
): Promise<void> => {
    await getVehicleById(vehicle_id);

    const result = await vehicleDAO.deleteVehicles(vehicle_id);

    if (result.affectedRows === 0) {
        throw new AppError(
            `Failed to delete vehicle with ID ${vehicle_id}`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};