/**
 * Author: Caleb Overmyer
 * Filename: vehicle.model.ts
 * Created: 07/15/2026
 */

/**
 * Defines the contract for a Vehicle object.
 */
export interface Vehicle {
    vehicle_id: number;
    user_id: number | null;
    color_id: number;
    year: number;
    make_id: number;
    state_id: number;
    plate_number: string;
    vin: string | null;
    created?: string;
}

export type CreateVehicleRequest = Omit<
    Vehicle,
    "vehicle_id" | "created"
>;

/**
 * Vehicle record returned by queries that join the associated user.
 */
export interface VehicleWithUser extends Vehicle {
    first_name: string | null;
    last_name: string | null;
}

/**
 * Application-level vehicle response with human-readable lookup values
 * and associated user information.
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

export interface UpdateVehicleRequest {
    vehicle_id: number;
    user_id?: number;
    color_id?: number;
    year?: number;
    make_id?: number;
    state_id?: number;
    plate_number?: string;
    vin?: string;
}

export interface VehicleSearchFilters {
    search?: string;
    plate_number?: string;
    vin?: string;
    user_id?: number;
    make?: string;
    color?: string;
    state?: string;
    year?: number;
}

export interface VehiclePaginationRequest extends VehicleSearchFilters {
    page?: number;
    pageSize?: number;
}

export interface PaginationMetadata {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface PaginatedVehicleResponse {
    vehicles: VehicleResponse[];
    pagination: PaginationMetadata;
}