
/**
 * Author: Caleb Overmyer
 * Filename: permit-request.dao.ts
 */

import { OkPacket, PoolConnection } from "mysql";

import {
    PermitRequest,
    CreatePermitRequestRecord,
    UpdatePermitRequestRequest,
    PermitRequestSearchFilters
} from "./permit-request.model";

import {
    executeWithExecutor,
    getExecutor
} from "../../../services/mysql.connector";

import { permitRequestQueries, buildUpdatePermitRequestQuery, buildPermitRequestSearchQuery } from "./permit-request.queries";

import {
    PermitRequestWithUser
} from "./permit-request.mapper";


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
 * Search permit requests with pagination.
 * Also retrieves the associated user's summary information.
 */
export const searchPermitRequests = async (
    filters: PermitRequestSearchFilters,
    page: number,
    pageSize: number,
    connection?: PoolConnection
): Promise<{
    permitRequests: PermitRequestWithUser[];
    totalRecords: number;
}> => {
    const executor = getExecutor(connection);
    const searchQuery = buildPermitRequestSearchQuery(filters);
    const offset = (page - 1) * pageSize;

    const searchSql = permitRequestQueries.searchPermitRequests
        .replace("{{WHERE}}", searchQuery.whereClause);

    const countSql = permitRequestQueries.countSearchPermitRequests
        .replace("{{WHERE}}", searchQuery.whereClause);

    const permitRequests =
        await executeWithExecutor<PermitRequestWithUser[]>(
            executor,
            searchSql,
            [...searchQuery.values, pageSize, offset]
        );

    const countResult =
        await executeWithExecutor<{ totalRecords: number }[]>(
            executor,
            countSql,
            searchQuery.values
        );

    return {
        permitRequests,
        totalRecords: Number(countResult[0]?.totalRecords ?? 0)
    };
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
