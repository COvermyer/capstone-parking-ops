import { OkPacket, PoolConnection } from "mysql";

import {
    executeWithExecutor,
    getExecutor
} from "../../../services/mysql.connector";

import {
    VehicleWithUser,
    UpdateVehicleRequest,
    CreateVehicleRequest,
    VehicleSearchFilters
} from "./vehicle.model";

import {
    buildUpdateVehicleQuery,
    buildVehicleSearchQuery,
    VehicleLookupIds,
    vehicleQueries
} from "./vehicle.queries";

// =============================
//              CREATE
// =============================

export const createVehicle = async (
    vehicle: CreateVehicleRequest,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        vehicleQueries.createVehicle,
        [
            vehicle.user_id,
            vehicle.color_id,
            vehicle.year,
            vehicle.make_id,
            vehicle.state_id,
            vehicle.plate_number,
            vehicle.vin
        ]
    );
};

// =============================
//              READ
// =============================

export const getAllVehicles = async (
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<VehicleWithUser[]>(
        executor,
        vehicleQueries.getAllVehicles,
        []
    );
};

export const getVehiclesByUserId = async (
    userId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<VehicleWithUser[]>(
        executor,
        vehicleQueries.getVehiclesByUserId,
        [userId]
    );
};

export const getVehiclesById = async (
    vehicleId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<VehicleWithUser[]>(
        executor,
        vehicleQueries.getVehiclesById,
        [vehicleId]
    );
};

export const getVehiclesByPlate = async (
    plateNumber: string,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<VehicleWithUser[]>(
        executor,
        vehicleQueries.getVehiclesByPlate,
        [`%${plateNumber}%`]
    );
};

export const getVehiclesByVin = async (
    vin: string,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<VehicleWithUser[]>(
        executor,
        vehicleQueries.getVehiclesByVin,
        [`%${vin}%`]
    );
};

// =============================
//          SEARCH / PAGINATION
// =============================

interface VehicleCountRow {
    totalRecords: number;
}

export const searchVehicles = async (
    filters: VehicleSearchFilters,
    lookupIds: VehicleLookupIds,
    page: number,
    pageSize: number,
    connection?: PoolConnection
): Promise<{
    vehicles: VehicleWithUser[];
    totalRecords: number;
}> => {
    const executor = getExecutor(connection);

    const searchQuery = buildVehicleSearchQuery(filters, lookupIds);

    const offset = (page - 1) * pageSize;

    const searchSql = vehicleQueries.searchVehicles.replace(
        "{{WHERE}}",
        searchQuery.whereClause
    );

    const countSql = vehicleQueries.countSearchVehicles.replace(
        "{{WHERE}}",
        searchQuery.whereClause
    );

    const vehicles = await executeWithExecutor<VehicleWithUser[]>(
        executor,
        searchSql,
        [...searchQuery.values, pageSize, offset]
    );

    const countResult = await executeWithExecutor<VehicleCountRow[]>(
        executor,
        countSql,
        searchQuery.values
    );

    return {
        vehicles,
        totalRecords: Number(countResult[0]?.totalRecords ?? 0)
    };
};

// =============================
//              UPDATE
// =============================

export const updateVehicle = async (
    updateRequest: UpdateVehicleRequest,
    connection?: PoolConnection
) => {
    const updateQuery = buildUpdateVehicleQuery(updateRequest);
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        updateQuery.sql,
        updateQuery.values
    );
};

// =============================
//              DELETE
// =============================

export const deleteVehicles = async (
    vehicleId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        vehicleQueries.deleteVehicle,
        [vehicleId]
    );
};