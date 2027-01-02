
import {
    PermitAssignment,
    PermitAssignmentResponse,
    PermitAssignmentUserSummary,
    PermitAssignmentVehicleSummary,
    PermitAssignmentLotSummary
} from "./permit-assignment.model";

import lookupService from "../../lookups/lookup.service";

import { AppError } from "../../../common/errors/app.error";
import { HTTP_STATUS } from "../../../common/errors/error-codes";

export interface PermitAssignmentWithUser extends PermitAssignment {
    user_first_name: string;
    user_last_name: string;
    user_company_id: string | null;

    vehicle_color_id: number;
    vehicle_year: number;
    vehicle_make_id: number;
    vehicle_state_id: number;
    vehicle_plate_number: string;
    vehicle_vin: string | null;

    lot_code: string;
    lot_name: string;

    permit_status: string;
}

export const toPermitAssignmentResponse = (
    assignment: PermitAssignmentWithUser
): PermitAssignmentResponse => {
    const color = lookupService.getColorById(
        assignment.vehicle_color_id
    );

    const make = lookupService.getMakeById(
        assignment.vehicle_make_id
    );

    const state = lookupService.getStateCode(
        assignment.vehicle_state_id
    );

    if (
        !color ||
        !make ||
        !state ||
        state.length < 2
    ) {
        throw new AppError(
            "Unable to map permit assignment vehicle lookup values.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    const user: PermitAssignmentUserSummary = {
        user_id: assignment.user_id,
        first_name: assignment.user_first_name,
        last_name: assignment.user_last_name,
        company_id: assignment.user_company_id
    };

    const vehicle: PermitAssignmentVehicleSummary = {
        vehicle_id: assignment.vehicle_id,
        state_abbreviation: state[1],
        plate_number: assignment.vehicle_plate_number,
        year: assignment.vehicle_year,
        make,
        color,
        vin: assignment.vehicle_vin
    };

    const lot: PermitAssignmentLotSummary = {
        lot_id: assignment.lot_id,
        lot_code: assignment.lot_code,
        lot_name: assignment.lot_name
    };

    return {
        permit_id: assignment.permit_id,
        barcode: assignment.barcode,
        vehicle_id: assignment.vehicle_id,
        user_id: assignment.user_id,
        lot_id: assignment.lot_id,
        permit_status_code: assignment.permit_status_code,
        expiration_date: assignment.expiration_date ?? null,
        created: assignment.created,
        user,
        vehicle,
        lot,
        permit_status: assignment.permit_status
    };
};
