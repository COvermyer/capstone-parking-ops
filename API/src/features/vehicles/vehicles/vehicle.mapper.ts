import {
    Vehicle,
    VehicleWithUser,
    VehicleResponse
} from './vehicle.model';

import lookupService from '../../lookups/lookup.service';

import { AppError } from '../../../common/errors/app.error';
import { HTTP_STATUS } from '../../../common/errors/error-codes';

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
            500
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
            500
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