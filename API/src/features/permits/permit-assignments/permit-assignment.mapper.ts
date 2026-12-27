
import {
    PermitAssignment,
    PermitAssignmentResponse,
    PermitAssignmentUserSummary
} from "./permit-assignment.model";

export interface PermitAssignmentWithUser extends PermitAssignment {
    user_first_name: string;
    user_last_name: string;
    user_company_id: string | null;
}

export const toPermitAssignmentResponse = (
    assignment: PermitAssignmentWithUser
): PermitAssignmentResponse => {
    const user: PermitAssignmentUserSummary = {
        user_id: assignment.user_id,
        first_name: assignment.user_first_name,
        last_name: assignment.user_last_name,
        company_id: assignment.user_company_id
    };

    return {
        permit_id: assignment.permit_id,
        barcode: assignment.barcode,
        vehicle_id: assignment.vehicle_id,
        user_id: assignment.user_id,
        user,
        lot_id: assignment.lot_id,
        permit_status_code: assignment.permit_status_code,
        expiration_date: assignment.expiration_date,
        created: assignment.created
    };
};
