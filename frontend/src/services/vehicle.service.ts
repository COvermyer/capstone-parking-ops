
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.service.ts
 * Description: Frontend vehicle API operations.
 */

import api from "./api";
import {
    GetMyVehiclesResponse,
    VehicleResponse
} from "../models/vehicle.model";

const getMyVehicles = async (): Promise<VehicleResponse[]> => {
    const response = await api.get<GetMyVehiclesResponse>(
        "/api/vehicles/me"
    );

    return response.data.vehicles;
};

const getVehiclesByUserId = async (
    userId: number
): Promise<VehicleResponse[]> => {
    const response = await api.get<GetMyVehiclesResponse>(
        `/api/vehicles/user/${userId}`
    );

    return response.data.vehicles;
};

const vehicleService = {
    getMyVehicles,
    getVehiclesByUserId
};

export default vehicleService;
