import api from './api';

import { VehicleResponse } from '../models/vehicle.model';

export interface VehicleSearchRequest {
    page?: number;
    pageSize?: number;
    search?: string;
    plate_number?: string;
    vin?: string;
    user_id?: number;
    make?: string;
    color?: string;
    state?: string;
    year?: number;
}

export interface VehiclePagination {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface SearchVehiclesResponse {
    success: boolean;
    vehicles: VehicleResponse[];
    pagination: VehiclePagination;
}

export interface GetVehiclesResponse {
    success: boolean;
    vehicles: VehicleResponse[];
}

export interface GetVehicleResponse {
    success: boolean;
    vehicle: VehicleResponse;
}

// =============================
//              READ
// =============================

const getMyVehicles = async (): Promise<VehicleResponse[]> => {
    const response = await api.get<GetVehiclesResponse>(
        '/api/vehicles/me'
    );

    return response.data.vehicles;
};

const getVehiclesByUserId = async (
    user_id: number
): Promise<VehicleResponse[]> => {
    const response = await api.get<GetVehiclesResponse>(
        `/api/vehicles/user/${user_id}`
    );

    return response.data.vehicles;
};

const searchVehicles = async (
    request: VehicleSearchRequest
): Promise<SearchVehiclesResponse> => {
    const response = await api.get<SearchVehiclesResponse>(
        '/api/vehicles',
        {
            params: request
        }
    );

    return response.data;
};

// =============================
//              EXPORT
// =============================

const vehicleService = {
    getMyVehicles,
    getVehiclesByUserId,
    searchVehicles
};

export default vehicleService;