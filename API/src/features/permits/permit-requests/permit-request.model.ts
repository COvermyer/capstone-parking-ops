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


export interface PermitRequestUserSummary {
    user_id: number;
    first_name: string;
    last_name: string;
    company_id: string | null;
}

export interface PermitRequestResponse extends PermitRequest {
    user: PermitRequestUserSummary;
}

export interface PermitRequestSearchFilters {
    search?: string;
    request_id?: number;
    user_id?: number;
    vehicle_id?: number;
    lot_id?: number;
    permit_request_status_code?: number;
    request_date?: string;
}

export interface PermitRequestPaginationRequest
    extends PermitRequestSearchFilters {
    page?: number;
    pageSize?: number;
}

export interface PermitRequestPaginationMetadata {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface PaginatedPermitRequestResponse {
    permitRequests: PermitRequestResponse[];
    pagination: PermitRequestPaginationMetadata;
}
