/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.model.ts
 * Created: 2026-11-29
 */

export interface PermitAssignment {
    permit_id: number;
    barcode: string;
    vehicle_id: number;
    user_id: number;
    lot_id: number;
    permit_status_code: number;
    expiration_date?: string;
    created?: string;
};

export interface CreatePermitAssignmentRequest {
    barcode: string;
    vehicle_id: number;
    user_id: number;
    lot_id: number;
    permit_status_code: number;
    expiration_date?: string | null;
}

export interface IssuePermitAssignmentRequest {
    user_id: number;
    vehicle_id: number;
    lot_id: number;
    expiration_date?: string | null;
}

export interface UpdatePermitAssignmentRequest {
    permit_id: number;
    barcode?: string;
    vehicle_id?: number;
    user_id?: number;
    lot_id?: number;
    permit_status_code?: number;
    expiration_date?: string;
};


export interface PermitAssignmentUserSummary {
    user_id: number;
    first_name: string;
    last_name: string;
    company_id: string | null;
}

export interface PermitAssignmentResponse extends PermitAssignment {
    user: PermitAssignmentUserSummary;
}

export interface PermitAssignmentSearchFilters {
    search?: string;
    barcode?: string;
    permit_id?: number;
    user_id?: number;
    vehicle_id?: number;
    lot_id?: number;
    permit_status_code?: number;
    expiration_date?: string;
}

export interface PermitAssignmentPaginationRequest
    extends PermitAssignmentSearchFilters {
    page?: number;
    pageSize?: number;
}

export interface PermitAssignmentPaginationMetadata {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface PaginatedPermitAssignmentResponse {
    permitAssignments: PermitAssignmentResponse[];
    pagination: PermitAssignmentPaginationMetadata;
}
