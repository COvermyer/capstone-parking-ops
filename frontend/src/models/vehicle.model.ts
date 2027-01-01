
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.model.ts
 * Description: Frontend vehicle data contracts.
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
