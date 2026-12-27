/**
 * Author: Caleb Overmyer
 * Filename: permit-request-status-code.model.ts
 * Created: 2026-11-29
 */
export interface PermitRequestStatusCode {
    status_code: number;
    status_message: string;
    created?: string;
}

export interface CreatePermitRequestStatusCodeRequest {
    status_message: string;
}