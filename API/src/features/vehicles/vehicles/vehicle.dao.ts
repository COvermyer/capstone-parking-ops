import { PoolConnection } from 'mysql';
import { executeWithExecutor, getExecutor } from '../../../services/mysql.connector';
import { Vehicle } from './vehicle.model';
import { vehicleQueries } from './vehicle.queries';

// =============================
//              CREATE
// =============================
export const createVehicle = async (vehicle: Vehicle, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor(executor, vehicleQueries.createVehicle, [vehicle.user_id, vehicle.color_id, vehicle.year, vehicle.make_id, vehicle.state_id, vehicle.plate_number, vehicle.vin]);
}

// =============================
//              READ
// =============================
export const getAllVehicles = async () => {
    // TODO:
};

export const getVehiclesByUserId = async () => {
    // TODO:
};

export const getVehiclesById = async () => {
    // TODO:
};

export const getVehiclesByPlate = async () => {
    // TODO:
}

export const getVehiclesByVin = async () => {
    // TODO:
};

// =============================
//              UPDATE
// =============================
export const updateVehicle = async () => {
    // TODO:
};


// =============================
//              DELETE
// =============================
export const deleteVehicles = async () => {
    // TODO:
};
