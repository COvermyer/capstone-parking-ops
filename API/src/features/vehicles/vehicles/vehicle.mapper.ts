import { Vehicle, VehicleResponse } from './vehicle.model';
import lookupService from '../../../services/lookup.service';
import { AppError } from '../../../common/errors/app.error';
import { HTTP_STATUS } from '../../../common/errors/error-codes';

export const toVehicleResponse = (
    vehicle: Vehicle,
): VehicleResponse => {
    // Plaintext values for color, make, and state are retrieved from the lookup service based on their respective IDs
    const color = lookupService.getColorById(vehicle.color_id);
    const make = lookupService.getMakeById(vehicle.make_id);

    const stateArray = lookupService.getStateCode(vehicle.state_id);
    const state = stateArray ? stateArray[0] : undefined;

    if (color === undefined || make === undefined || state === undefined) {
        throw new AppError('Failed to map vehicle to VehicleResponse: Missing lookup values for color, make, or state.', HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }

    let response: VehicleResponse = {
        ...vehicle,
        color,
        make,
        state
    };
    return response;
}

export const toVehicle = (
    response: VehicleResponse,
): Vehicle => {
    // Retrieve IDs for color, make, and state based on their plaintext values from the lookup service
    const color_id = lookupService.getColorIdByName(response.color);
    const make_id = lookupService.getMakeIdByName(response.make);
    const state_id = lookupService.getStateIdByCode(response.state);

    if (color_id === undefined || make_id === undefined || state_id === undefined) {
        throw new AppError('Failed to map VehicleResponse to vehicle: Missing lookup IDs for color, make, or state.', HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }

    let vehicle: Vehicle = {
        ...response,
        color_id,
        make_id,
        state_id
    };
    return vehicle;
};