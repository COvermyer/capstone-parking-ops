/**
 * Author: Caleb Overmyer
 * Filename: permit-request-status-code.dao.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";
import { PermitRequestStatusCode, CreatePermitRequestStatusCodeRequest } from "./permit-request-status-code.model";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import { permitRequestStatusCodeQueries } from "./permit-request-status-code.queries";

// =============================
//              CREATE
// =============================
export const createPermitRequestStatusCode = (request: CreatePermitRequestStatusCodeRequest, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, permitRequestStatusCodeQueries.createPermitRequestStatusCode, [request.status_message]);
};

// =============================
//              READ
// =============================
export const getAllPermitRequestStatusCodes = (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<PermitRequestStatusCode[]>(executor, permitRequestStatusCodeQueries.getAllPermitRequestStatusCodes, []);
};

export const getPermitRequestStatusCodeById = (statusCode: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<PermitRequestStatusCode[]>(executor, permitRequestStatusCodeQueries.getPermitRequestStatusCodeById, [statusCode]);
};

// =============================
//              UPDATE
// =============================
export const updatePermitRequestStatusCode = (permitRequestStatusCode: PermitRequestStatusCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, permitRequestStatusCodeQueries.updatePermitRequestStatusCode, [permitRequestStatusCode.status_message, permitRequestStatusCode.status_code])
};

// =============================
//              DELETE
// =============================
export const deletePermitRequestStatusCode = (statusCode: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, permitRequestStatusCodeQueries.deletePermitRequestStatusCode, [statusCode]);
};
