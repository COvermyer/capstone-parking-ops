import api from './api';

import {
    VehicleResponse,
    GetVehiclesResponse,
    GetVehicleResponse,
    VehicleSearchRequest,
    SearchVehiclesResponse,
    CreateVehicleRequest,
    CreateVehicleResponse,
    UpdateVehicleRequest,
    UpdateVehicleResponse,
} from '../models/vehicle.model';


// =============================
//              CREATE
// =============================

const createVehicle = async (
    request: CreateVehicleRequest
): Promise<VehicleResponse> => {
    const response = await api.post<CreateVehicleResponse>(
        '/api/vehicles',
        request
    );

    return response.data.vehicle;
};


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

const getVehicleById = async (
    vehicle_id: number
): Promise<VehicleResponse> => {
    const response = await api.get<GetVehicleResponse>(
        `/api/vehicles/${vehicle_id}`
    );

    return response.data.vehicle;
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
//              UPDATE
// =============================

const updateVehicle = async (
    vehicle_id: number,
    request: UpdateVehicleRequest
): Promise<VehicleResponse> => {
    const response = await api.patch<UpdateVehicleResponse>(
        `/api/vehicles/${vehicle_id}`,
        request
    );

    return response.data.vehicle;
};


// =============================
//              EXPORT
// =============================

const vehicleService = {
    createVehicle,
    getMyVehicles,
    getVehiclesByUserId,
    getVehicleById,
    searchVehicles,
    updateVehicle
};

export default vehicleService;