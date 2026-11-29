/**
 * Author: Caleb Overmyer
 * Filename: user.service.ts
 * Created 2026-11-29
 */

import { Vehicle } from "./vehicle.model";
import * as vehicleDAO from "./vehicle.dao";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

export const getAllVehicles = async (): Promise<Vehicle[]> => {
    const vehicles = await vehicleDAO.getAllVehicles();
    if (vehicles.length === 0) {
        throw new AppError("No vehicles found", HTTP_STATUS.NOT_FOUND);
    }

    return vehicles;
};