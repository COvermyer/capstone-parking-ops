/**
 * Author: Caleb Overmyer
 * Filename: vehicle-make-code.dao.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
import { OkPacket, PoolConnection } from "mysql";
import { getExecutor, executeWithExecutor } from "../../../services/mysql.connector";
import { VehicleMakeCode } from "./vehicle-make-code.model";
import { vehicleMakeCodeQueries } from "./vehicle-make-code.queries";
import { ColorCode } from "../color-codes/color-code.model";
import { colorCodeQueries } from "../color-codes/color-code.queries";

// =============================
//              CREATE
// =============================
/**
 * Creates a color code
 * @param colorCode 
 * @param connection 
 * @returns 
 */
export const createVehicleMakeCode = async (colorCode: ColorCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, colorCodeQueries.createColorCode, [colorCode.color_name]);
};

// =============================
//              READ
// =============================
/**
 * Get all VehicleMakeCodes DAO method
 * @returns a Promise of a VehicleMakeCode array
 */
export const readVehicleMakeCodes = async (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<VehicleMakeCode[]>(executor, vehicleMakeCodeQueries.getAllVehicleMakeCodes, []);
}

/**
 * Get by make_id VehicleMakeCodes DAO method
 * @param make_id the make_id of the requested VehicleMakeCode
 * @returns a Promise of a VehicleMakeCode array
 */
export const readVehicleMakeCodeById = async (make_id: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<VehicleMakeCode[]>(executor, vehicleMakeCodeQueries.getVehicleMakeCodeById, [make_id]);
}

/**
 * Get by make_name VehicleMakeCodes DAO method
 * @param make_name the make_id of the requested VehicleMakeCode
 * @returns a Promise of a VehicleMakeCode array
 */
export const readVehicleMakeCodeByName = async (make_name: string, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<VehicleMakeCode[]>(executor, vehicleMakeCodeQueries.getVehicleMakeCodeByName, [make_name.toUpperCase()]);
}

// =============================
//              UPDATE
// =============================
/**
 * Updates a Vehicle make code
 * @param updateRequest 
 * @param connection 
 * @returns 
 */
export const updateVehicleMakeCode = async (updateRequest: VehicleMakeCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, vehicleMakeCodeQueries.updateVehicleMakeCode, [updateRequest.make_name, updateRequest.vehicle_make_id]);
};

// =============================
//              DELETE
// =============================
/**
 * Deletes a Vehicle Make Code
 * @param make_id 
 * @param connection 
 * @returns 
 */
export const deleteVehicleMakeCode = async (make_id: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor(executor, vehicleMakeCodeQueries.deleteVehicleMakeCode, [make_id]);
};