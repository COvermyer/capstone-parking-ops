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

/**
 * Data submitted by the authenticated user.
 * The backend determines the user_id and initial status.
 */
export interface CreatePermitRequestRequest {
    lot_id: number;
    vehicle_id: number;
}

/**
 * Complete data used internally when inserting a request.
 */
export interface CreatePermitRequestRecord {
    permit_request_status_code: number;
    lot_id: number;
    vehicle_id: number;
    user_id: number;
}

/**
 * Internal update request.
 * Status changes should be performed through dedicated service
 * operations such as approve, deny, and withdraw.
 */
export interface UpdatePermitRequestRequest {
    request_id: number;
    permit_request_status_code?: number;
}