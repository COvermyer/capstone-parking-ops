/**
 * Author: Caleb Overmyer
 * Filename: vehicle.model.ts
 * Created: 07/15/2026
 */
/**
 * Defines the contract for a Vehicle object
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
};

export type CreateVehicleRequest = Omit<
    Vehicle,
    "vehicle_id" | "created"
>;

/**
 * Defines the contract for an UpdateVehicleRequest, allowing field exclusion for partial/PATCH updates
 */
export interface UpdateVehicleRequest {
    vehicle_id: number;
    user_id?: number;
    color_id?: number;
    year?: number;
    make_id?: number;
    state_id?: number;
    plate_number?: string;
    vin?: string;
};

/**
 * Defines the application-level contract for a VehicleResponse, which includes the human-readable values for color, make, and state
 */
export interface VehicleResponse {
    vehicle_id: number;
    user_id: number | null;
    color: string;
    year: number;
    make: string;
    state: string;
    plate_number: string;
    vin: string | null;
    created?: string;
};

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