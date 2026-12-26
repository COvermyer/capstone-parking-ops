
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.service.ts
 * Created: 2026-12-26
 */

import { Vehicle, VehicleResponse, UpdateVehicleRequest, CreateVehicleRequest } from "./vehicle.model";
import * as vehicleMapper from "./vehicle.mapper";
import * as vehicleDAO from "./vehicle.dao";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

// =============================
//              CREATE
// =============================

export const createVehicle = async (
    vehicle: CreateVehicleRequest
): Promise<VehicleResponse> => {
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
    const vehicles: Vehicle[] = await vehicleDAO.getAllVehicles();

    if (vehicles.length === 0) {
        throw new AppError("No vehicles found", HTTP_STATUS.NOT_FOUND);
    }

    return vehicles.map(vehicleMapper.toVehicleResponse);
};

export const getVehicleById = async (
    vehicle_id: number
): Promise<VehicleResponse> => {
    const vehicle: Vehicle | undefined =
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
    const vehicles: Vehicle[] =
        await vehicleDAO.getVehiclesByUserId(user_id);

    if (vehicles.length === 0) {
        throw new AppError(
            `No vehicles found for user with ID ${user_id}`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return vehicles.map(vehicleMapper.toVehicleResponse);
};

export const getVehiclesByPlate = async (
    plate_number: string
): Promise<VehicleResponse[]> => {
    const vehicles: Vehicle[] =
        await vehicleDAO.getVehiclesByPlate(plate_number);

    if (vehicles.length === 0) {
        throw new AppError(
            `No vehicles found with plate number ${plate_number}`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return vehicles.map(vehicleMapper.toVehicleResponse);
};

export const getVehiclesByVin = async (
    vin: string
): Promise<VehicleResponse[]> => {
    const vehicles: Vehicle[] =
        await vehicleDAO.getVehiclesByVin(vin);

    if (vehicles.length === 0) {
        throw new AppError(
            `No vehicles found with VIN ${vin}`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return vehicles.map(vehicleMapper.toVehicleResponse);
};

// =============================
//              UPDATE
// =============================

export const updateVehicle = async (
    updateRequest: UpdateVehicleRequest
): Promise<VehicleResponse> => {
    const { vehicle_id } = updateRequest;

    // Verify that the vehicle exists before attempting an update.
    await getVehicleById(vehicle_id);

    // Ensure at least one field was provided for updating.
    const updateFields = Object.keys(updateRequest).filter(
        key => key !== "vehicle_id"
    );

    if (updateFields.length === 0) {
        throw new AppError(
            "No vehicle fields provided for update",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    await vehicleDAO.updateVehicle(updateRequest);

    // Retrieve the updated vehicle and return its mapped response.
    return getVehicleById(vehicle_id);
};

// =============================
//              DELETE
// =============================

export const deleteVehicle = async (
    vehicle_id: number
): Promise<void> => {
    // Verify that the vehicle exists before deleting.
    await getVehicleById(vehicle_id);

    const result = await vehicleDAO.deleteVehicles(vehicle_id);

    if (result.affectedRows === 0) {
        throw new AppError(
            `Failed to delete vehicle with ID ${vehicle_id}`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};
