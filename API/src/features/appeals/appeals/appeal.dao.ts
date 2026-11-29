/**
 * Author: Caleb Overmyer
 * Filename: appeal.dao.ts
 * Created: 2026-11-28
 */

import { OkPacket, PoolConnection } from "mysql";
import { Appeal } from "./appeal.model";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import { appealQueries } from "./appeal.queries";

// =============================
//              CREATE
// =============================
export const createAppeal = (appeal: Appeal, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, appealQueries.createAppeal, 
        [
            appeal.appeal_status_code,
            appeal.appeal_text
        ]
    );
};

// =============================
//              READ
// =============================
export const getAllAppeals = (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<Appeal[]>(executor, appealQueries.getAllAppeals, []);
};

export const getAppealById = (appealId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<Appeal[]>(executor, appealQueries.getAppealById, [appealId]);
};

// =============================
//              UPDATE
// =============================
export const updateAppeal = (appeal: Appeal, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, appealQueries.updateAppeal, 
        [
            appeal.appeal_status_code,
            appeal.appeal_text,
            appeal.appeal_id
        ]
    );
};

// =============================
//              DELETE
// =============================
export const deleteAppeal = (appealId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, appealQueries.deleteAppeal, [appealId]);
}