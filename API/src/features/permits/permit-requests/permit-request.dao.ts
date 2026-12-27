
/**
 * Author: Caleb Overmyer
 * Filename: permit-request.dao.ts
 */

import { OkPacket, PoolConnection } from "mysql";

import {
    PermitRequest,
    CreatePermitRequestRecord,
    UpdatePermitRequestRequest
} from "./permit-request.model";

import {
    executeWithExecutor,
    getExecutor
} from "../../../services/mysql.connector";

import { permitRequestQueries, buildUpdatePermitRequestQuery } from "./permit-request.queries";

/**
 * Create a permit request.
 */
export const createPermitRequest = async (
    permitRequest: CreatePermitRequestRecord,
    connection?: PoolConnection
): Promise<OkPacket> => {
    const executor = getExecutor(connection);

    return await executeWithExecutor<OkPacket>(
        executor,
        permitRequestQueries.createPermitRequest,
        [
            permitRequest.permit_request_status_code,
            permitRequest.lot_id,
            permitRequest.vehicle_id,
            permitRequest.user_id
        ]
    );
};

/**
 * Retrieve all permit requests.
 * Returns an empty array when no records exist.
 */
export const getAllPermitRequests = async (
    connection?: PoolConnection
): Promise<PermitRequest[]> => {
    const executor = getExecutor(connection);

    return await executeWithExecutor<PermitRequest[]>(
        executor,
        permitRequestQueries.getAllPermitRequests,
        []
    );
};

/**
 * Retrieve a permit request by its ID.
 * Returns an empty array when no matching record exists.
 */
export const getPermitRequestById = async (
    requestId: number,
    connection?: PoolConnection
): Promise<PermitRequest[]> => {
    const executor = getExecutor(connection);

    return await executeWithExecutor<PermitRequest[]>(
        executor,
        permitRequestQueries.getPermitRequestById,
        [requestId]
    );
};

/**
 * Retrieve permit requests belonging to a user.
 * Returns an empty array when the user has no requests.
 */
export const getPermitRequestsByUserId = async (
    userId: number,
    connection?: PoolConnection
): Promise<PermitRequest[]> => {
    const executor = getExecutor(connection);

    return await executeWithExecutor<PermitRequest[]>(
        executor,
        permitRequestQueries.getPermitRequestsByUserId,
        [userId]
    );
};

/**
 * Update a permit request.
 */
export const updatePermitRequest = async (
    updateRequest: UpdatePermitRequestRequest,
    connection?: PoolConnection
): Promise<OkPacket> => {
    const { sql, values } =
        buildUpdatePermitRequestQuery(updateRequest);

    const executor = getExecutor(connection);

    return await executeWithExecutor<OkPacket>(
        executor,
        sql,
        values
    );
};

/**
 * Delete a permit request.
 */
export const deletePermitRequest = async (
    requestId: number,
    connection?: PoolConnection
): Promise<OkPacket> => {
    const executor = getExecutor(connection);

    return await executeWithExecutor<OkPacket>(
        executor,
        permitRequestQueries.deletePermitRequest,
        [requestId]
    );
};
