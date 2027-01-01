import {
    Vehicle,
    VehicleWithUser,
    VehicleResponse,
    CreateVehicleRequest,
    VehicleCreateRecord,
    UpdateVehicleRequest,
    VehicleUpdateRecord
} from './vehicle.model';

import lookupService from '../../lookups/lookup.service';

import { AppError } from '../../../common/errors/app.error';
import { HTTP_STATUS } from '../../../common/errors/error-codes';

// =============================
//              CREATE
// =============================

export const toVehicleCreateRecord = (
    request: CreateVehicleRequest
): VehicleCreateRecord => {
    const color_id = lookupService.getColorIdByName(request.color);
    const make_id = lookupService.getMakeIdByName(request.make);
    const state_id = lookupService.getStateIdByCode(
        request.state_abbreviation
    );

    if (
        color_id === undefined ||
        make_id === undefined ||
        state_id === undefined
    ) {
        throw new AppError(
            'Invalid vehicle lookup values provided.',
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return {
        user_id: request.user_id,
        color_id,
        year: request.year,
        make_id,
        state_id,
        plate_number: request.plate_number,
        vin: request.vin
    };
};

// =============================
//              READ
// =============================

export const toVehicleResponse = (
    vehicle: VehicleWithUser
): VehicleResponse => {
    const color = lookupService.getColorById(vehicle.color_id);
    const make = lookupService.getMakeById(vehicle.make_id);
    const state = lookupService.getStateCode(vehicle.state_id);

    if (
        !color ||
        !make ||
        !state ||
        state.length < 2
    ) {
        throw new AppError(
            "Unable to map vehicle lookup values.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return {
        vehicle_id: vehicle.vehicle_id,
        user_id: vehicle.user_id,
        first_name: vehicle.first_name,
        last_name: vehicle.last_name,
        color,
        year: vehicle.year,
        make,
        state_name: state[0],
        state_abbreviation: state[1],
        plate_number: vehicle.plate_number,
        vin: vehicle.vin,
        created: vehicle.created
    };
};

/**
 * Converts an application response into the database representation.
 * Retained for existing code that uses this conversion.
 */
export const toVehicle = (
    response: VehicleResponse
): Vehicle => {
    const color_id = lookupService.getColorIdByName(response.color);
    const make_id = lookupService.getMakeIdByName(response.make);
    const state_id = lookupService.getStateIdByCode(
        response.state_abbreviation
    );

    if (
        color_id === undefined ||
        make_id === undefined ||
        state_id === undefined
    ) {
        throw new AppError(
            "Unable to map vehicle response lookup values.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return {
        vehicle_id: response.vehicle_id,
        user_id: response.user_id,
        color_id,
        year: response.year,
        make_id,
        state_id,
        plate_number: response.plate_number,
        vin: response.vin,
        created: response.created
    };
};

// =============================
//              UPDATE
// =============================

export const toVehicleUpdateRecord = (
    request: UpdateVehicleRequest
): VehicleUpdateRecord => {
    const updateRecord: VehicleUpdateRecord = {
        vehicle_id: request.vehicle_id
    };

    if (request.user_id !== undefined) {
        updateRecord.user_id = request.user_id;
    }

    if (request.color !== undefined) {
        const color_id = lookupService.getColorIdByName(request.color);

        if (color_id === undefined) {
            throw new AppError(
                "Invalid vehicle color provided.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        updateRecord.color_id = color_id;
    }

    if (request.year !== undefined) {
        updateRecord.year = request.year;
    }

    if (request.make !== undefined) {
        const make_id = lookupService.getMakeIdByName(request.make);

        if (make_id === undefined) {
            throw new AppError(
                "Invalid vehicle make provided.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        updateRecord.make_id = make_id;
    }

    if (request.state_abbreviation !== undefined) {
        const state_id = lookupService.getStateIdByCode(
            request.state_abbreviation
        );

        if (state_id === undefined) {
            throw new AppError(
                "Invalid registration state provided.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        updateRecord.state_id = state_id;
    }

    if (request.plate_number !== undefined) {
        updateRecord.plate_number = request.plate_number;
    }

    if (request.vin !== undefined) {
        updateRecord.vin = request.vin;
    }

    return updateRecord;
};