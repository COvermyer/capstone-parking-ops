/**
 * Author: Caleb Overmyer
 * Filename: permit-request.dao.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import { buildUpdatePermitRequestQuery, permitRequestQueries } from "./permit-request.queries";
import { PermitRequest, UpdatePermitRequestRequest } from "./permit-request.model";

// =============================
//              CREATE
// =============================
export const createPermitRequest = (permitRequest: PermitRequest, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, permitRequestQueries.createPermitRequest, 
        [
            permitRequest.permit_request_status_code,
            permitRequest.lot_id,
            permitRequest.vehicle_id,
            permitRequest.user_id
        ]
    );
};

// =============================
//              READ
// =============================
export const getAllPermitRequests = (requestId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<PermitRequest[]>(executor, permitRequestQueries.getAllPermitRequests, [requestId]);
};

export const getPermitAssignmentById = (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<PermitRequest[]>(executor, permitRequestQueries.getPermitRequestById, []);
};

// =============================
//              UPDATE
// =============================
export const updatePermitRequest = (updatePermitRequestRequest: UpdatePermitRequestRequest, connection?: PoolConnection) => {
    const updateQuery= buildUpdatePermitRequestQuery(updatePermitRequestRequest);
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, updateQuery.sql, updateQuery.values);
};

// =============================
//              DELETE
// =============================
export const deletePermitRequest = (requestId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, permitRequestQueries.deletePermitRequest, [requestId]);
};
