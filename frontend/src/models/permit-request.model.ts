
export interface PermitRequest {
    request_id: number;
    permit_request_status_code: number;
    status_message?: string;
    lot_id: number;
    vehicle_id: number;
    user_id: number;
    request_date?: string;
}

export interface GetMyPermitRequestsResponse {
    success: boolean;
    permit_requests: PermitRequest[];
}
