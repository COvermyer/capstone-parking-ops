/**
 * Author: Caleb Overmyer
 * Filename: permit-request.model.ts
 * Created: 2026-11-29
 */

export interface PermitRequest {
    request_id: number;
    permit_request_status_code: number;
    lot_id: number;
    vehicle_id: number;
    user_id: number;
    request_date?: string;
}

export interface UpdatePermitRequestRequest {
    request_id: number;
    permit_request_status_code?: number;
    lot_id?: number;
    vehicle_id?: number;
    user_id?: number;
}