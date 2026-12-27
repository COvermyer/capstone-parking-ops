
export interface PermitAssignment {
    permit_id: number;
    barcode: string;
    vehicle_id: number;
    user_id: number;
    lot_id: number;
    permit_status_code: number;
    status_message?: string;
    expiration_date: string | null;
    created?: string;
}

export interface GetMyPermitAssignmentsResponse {
    success: boolean;
    permit_assignments: PermitAssignment[];
}
