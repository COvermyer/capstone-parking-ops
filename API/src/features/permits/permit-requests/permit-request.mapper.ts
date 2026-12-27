
/**
 * Author: Caleb Overmyer
 * Filename: permit-request.mapper.ts
 */

import {
    PermitRequest,
    PermitRequestResponse,
    PermitRequestUserSummary
} from "./permit-request.model";

export interface PermitRequestWithUser extends PermitRequest {
    user_first_name: string;
    user_last_name: string;
    user_company_id: string | null;
}

export const toPermitRequestResponse = (
    request: PermitRequestWithUser
): PermitRequestResponse => {
    const user: PermitRequestUserSummary = {
        user_id: request.user_id,
        first_name: request.user_first_name,
        last_name: request.user_last_name,
        company_id: request.user_company_id
    };

    return {
        request_id: request.request_id,
        permit_request_status_code: request.permit_request_status_code,
        lot_id: request.lot_id,
        vehicle_id: request.vehicle_id,
        user_id: request.user_id,
        request_date: request.request_date,
        user
    };
};
