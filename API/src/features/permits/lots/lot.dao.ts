
/**
 * Author: Caleb Overmyer
 * Filename: lot.dao.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";

import {
    Lot,
    CreateLotRequest,
    UpdateLotRequest
} from "./lot.model";

import {
    buildUpdateLotQuery,
    lotQueries
} from "./lot.queries";

import {
    executeWithExecutor,
    getExecutor
} from "../../../services/mysql.connector";

// =============================
//              CREATE
// =============================

export const createLot = async (
    lot: CreateLotRequest,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        lotQueries.createLot,
        [
            lot.lot_name,
            lot.total_spaces,
            lot.lot_code
        ]
    );
};

// =============================
//              READ
// =============================

export const getAllLots = async (
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<Lot[]>(
        executor,
        lotQueries.getAllLots,
        []
    );
};

export const getLotsById = async (
    lotId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<Lot[]>(
        executor,
        lotQueries.getLotById,
        [lotId]
    );
};

// =============================
//              UPDATE
// =============================

export const updateLot = async (
    updateRequest: UpdateLotRequest,
    connection?: PoolConnection
) => {
    const updateQuery = buildUpdateLotQuery(updateRequest);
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

export const deleteLot = async (
    lotId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        lotQueries.deleteLot,
        [lotId]
    );
};
