
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.model.ts
 * Description: Frontend vehicle data contracts.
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
}

export interface GetMyVehiclesResponse {
    success: boolean;
    vehicles: VehicleResponse[];
}
