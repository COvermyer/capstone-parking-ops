
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.model.ts
 * Description: Frontend vehicle data contracts.
 * 
 * TODO: Cleanup a few duplicated interfaces - they were created in the files before i created a dedicated model file
 * and are used in various places. Duplicates are preserved for now to not break components before cleanup phase
 * GetMyVehiclesResponse
 * GetVehicleResponse
 * GetVehiclesResponse
 */

export interface VehicleResponse {
    vehicle_id: number;
    user_id: number | null;
    first_name: string | null;
    last_name: string | null;
    color: string;
    year: number;
    make: string;
    state_name: string;
    state_abbreviation: string;
    plate_number: string;
    vin: string | null;
    created?: string;
}

export interface GetMyVehiclesResponse {
    success: boolean;
    vehicles: VehicleResponse[];
}

export interface CreateVehicleRequest {
    user_id: number | null;
    color: string;
    year: number;
    make: string;
    state_abbreviation: string;
    plate_number: string;
    vin: string | null;
}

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

export interface CreateVehicleResponse {
    success: boolean;
    message: string;
    vehicle: VehicleResponse;
}

export interface UpdateVehicleRequest {
    user_id?: number | null;
    color?: string;
    year?: number;
    make?: string;
    state_abbreviation?: string;
    plate_number?: string;
    vin?: string | null;
}

export interface UpdateVehicleResponse {
    success: boolean;
    message: string;
    vehicle: VehicleResponse;
}