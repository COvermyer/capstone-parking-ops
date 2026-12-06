/**
 * Author: Caleb Overmyer
 * Filename: user.service.ts
 * Created 2026-11-29
 */

import { Vehicle, VehicleResponse } from "./vehicle.model";
import * as vehicleMapper from "./vehicle.mapper";
import * as vehicleDAO from "./vehicle.dao";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

export const getAllVehicles = async (): Promise<VehicleResponse[]> => {
    const vehicles: Vehicle[] = await vehicleDAO.getAllVehicles();
    if (vehicles.length === 0) {
        throw new AppError("No vehicles found", HTTP_STATUS.NOT_FOUND);
    }

    let response: VehicleResponse[] = [];
    for (const vehicle of vehicles) {
        response.push(vehicleMapper.toVehicleResponse(vehicle));
    }

    return response;
};

export const getVehicleById = async (vehicle_id: number): Promise<VehicleResponse> => {
    const vehicle: Vehicle | null = (await vehicleDAO.getVehiclesById(vehicle_id))[0];
    if (!vehicle) {
        throw new AppError(`Vehicle with ID ${vehicle_id} not found`, HTTP_STATUS.NOT_FOUND);
    }

    return vehicleMapper.toVehicleResponse(vehicle);
};

export const getVehiclesByUserId = async (user_id: number): Promise<VehicleResponse[]> => {
    const vehicles: Vehicle[] = await vehicleDAO.getVehiclesByUserId(user_id);
    if (vehicles.length === 0) {
        throw new AppError(`No vehicles found for user with ID ${user_id}`, HTTP_STATUS.NOT_FOUND);
    }

    let response: VehicleResponse[] = [];
    for (const vehicle of vehicles) {
        response.push(vehicleMapper.toVehicleResponse(vehicle));
    }
    return response;
};