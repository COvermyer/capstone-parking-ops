/**
 * Author: Caleb Overmyer
 * Filename: enforced-location.dao.ts
 * Created: 2026-11-28
 */

import { OkPacket, PoolConnection } from "mysql";
import { EnforcedLocation } from "./enforced-location.model";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import { enforcedLocationQueries } from "./enforced-location.queries";

// =============================
//              CREATE
// =============================
export const createEnforcedLocation = (location: EnforcedLocation, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, enforcedLocationQueries.createEnforcedLocation, 
        [
            location.location_name,
            location.location_number
        ]
    );
};


// =============================
//              READ
// =============================
export const getAllEnforcedLocations = (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<EnforcedLocation[]>(executor, enforcedLocationQueries.getAllEnforcedLocations, []);
};

export const getEnforcedLocationById = (locationId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<EnforcedLocation[]>(executor, enforcedLocationQueries.getEnforcedLocationById, [locationId]);
}

// =============================
//              UPDATE
// =============================
export const updateEnforcedLocation = (location: EnforcedLocation, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, enforcedLocationQueries.updateEnforcedLocation, 
        [
            location.location_name,
            location.location_number,
            location.location_id
        ]
    );
};

// =============================
//              DELETE
// =============================
export const deleteEnforcedLocation = (locationId: number, connection: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, enforcedLocationQueries.deleteEnforcedLocation, [locationId]);
};
