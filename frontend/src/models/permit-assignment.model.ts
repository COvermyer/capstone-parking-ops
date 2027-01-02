
export interface PermitAssignmentUserSummary {
    user_id: number;
    first_name: string;
    last_name: string;
    company_id: string | null;
}

export interface PermitAssignmentVehicleSummary {
    vehicle_id: number;
    state_abbreviation: string;
    plate_number: string;
    year: number;
    make: string;
    color: string;
    vin: string | null;
}

export interface PermitAssignmentLotSummary {
    lot_id: number;
    lot_code: string;
    lot_name: string;
}

export interface PermitAssignment {
    permit_id: number;
    barcode: string;
    vehicle_id: number;
    user_id: number;
    lot_id: number;
    permit_status_code: number;
    expiration_date: string | null;
    created?: string;

    user: PermitAssignmentUserSummary;
    vehicle: PermitAssignmentVehicleSummary;
    lot: PermitAssignmentLotSummary;
    permit_status: string;
}

export interface GetMyPermitAssignmentsResponse {
    success: boolean;
    permitAssignments: PermitAssignment[];
}

export interface GetPermitAssignmentsByUserIdResponse {
    success: boolean;
    permitAssignments: PermitAssignment[];
}

export interface GetPermitAssignmentResponse {
    success: boolean;
    permitAssignment: PermitAssignment;
}

export interface IssuePermitAssignmentRequest {
    user_id: number;
    vehicle_id: number;
    lot_id: number;
    expiration_date?: string | null;
}

export interface IssuePermitAssignmentResponse {
    success: boolean;
    message: string;
    permitAssignment: PermitAssignment;
}

export interface UpdatePermitAssignmentRequest {
    barcode?: string;
    vehicle_id?: number;
    user_id?: number;
    lot_id?: number;
    permit_status_code?: number;
    expiration_date?: string | null;
}

export interface UpdatePermitAssignmentResponse {
    success: boolean;
    message: string;
    permitAssignment: PermitAssignment;
}

export interface PermitAssignmentSearchRequest {
    page?: number;
    pageSize?: number;
    search?: string;
    barcode?: string;
    permit_id?: number;
    user_id?: number;
    vehicle_id?: number;
    lot_id?: number;
    permit_status_code?: number;
    expiration_date?: string;
}

export interface PermitAssignmentPagination {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface SearchPermitAssignmentsResponse {
    success: boolean;
    permitAssignments: PermitAssignment[];
    pagination: PermitAssignmentPagination;
}
