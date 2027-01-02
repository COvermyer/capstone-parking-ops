
/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.dao.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";

import {
    executeWithExecutor,
    getExecutor
} from "../../../services/mysql.connector";

import {
    PermitAssignment,
    CreatePermitAssignmentRequest,
    UpdatePermitAssignmentRequest,
    PermitAssignmentSearchFilters
} from "./permit-assignment.model";

import {
    buildUpdatePermitAssignmentQuery,
    PermitAssignmentQueries,
    buildPermitAssignmentSearchQuery
} from "./permit-assignment.queries";

import {
    PermitAssignmentWithUser
} from "./permit-assignment.mapper";


// =============================
//              CREATE
// =============================

export const createPermitAssignment = (
    permitAssignment: CreatePermitAssignmentRequest,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        PermitAssignmentQueries.createPermitAssignment,
        [
            permitAssignment.barcode,
            permitAssignment.vehicle_id,
            permitAssignment.user_id,
            permitAssignment.lot_id,
            permitAssignment.permit_status_code,
            permitAssignment.expiration_date ?? null
        ]
    );
};


// =============================
//              READ
// =============================

export const getAllPermitAssignments = (
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<PermitAssignment[]>(
        executor,
        PermitAssignmentQueries.getAllPermitAssignments,
        []
    );
};

export const getPermitAssignmentsById = (
    permitId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<PermitAssignment[]>(
        executor,
        PermitAssignmentQueries.getPermitAssignmentById,
        [permitId]
    );
};

export const getPermitAssignmentResponseById = (
    permitId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<PermitAssignmentWithUser[]>(
        executor,
        PermitAssignmentQueries.getPermitAssignmentResponseById,
        [permitId]
    );
};

export const getPermitAssignmentByBarcode = (
    barcode: string,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<PermitAssignment[]>(
        executor,
        PermitAssignmentQueries.getPermitAssignmentByBarcode,
        [barcode]
    );
};

export const getPermitAssignmentsByUserId = (
    userId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<PermitAssignment[]>(
        executor,
        PermitAssignmentQueries.getPermitAssignmentsByUserId,
        [userId]
    );
};

export const getPermitAssignmentResponsesByUserId = (
    userId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<PermitAssignmentWithUser[]>(
        executor,
        PermitAssignmentQueries.getPermitAssignmentResponsesByUserId,
        [userId]
    );
};

export const searchPermitAssignments = async (
    filters: PermitAssignmentSearchFilters,
    page: number,
    pageSize: number,
    connection?: PoolConnection
): Promise<{
    permitAssignments: PermitAssignmentWithUser[];
    totalRecords: number;
}> => {
    const executor = getExecutor(connection);

    const searchQuery = buildPermitAssignmentSearchQuery(filters);
    const offset = (page - 1) * pageSize;

    const searchSql = PermitAssignmentQueries.searchPermitAssignments
        .replace("{{WHERE}}", searchQuery.whereClause);

    const countSql = PermitAssignmentQueries.countSearchPermitAssignments
        .replace("{{WHERE}}", searchQuery.whereClause);

    const permitAssignments =
        await executeWithExecutor<PermitAssignmentWithUser[]>(
            executor,
            searchSql,
            [...searchQuery.values, pageSize, offset]
        );

    const countResult = await executeWithExecutor<
        { totalRecords: number }[]
    >(
        executor,
        countSql,
        searchQuery.values
    );

    return {
        permitAssignments,
        totalRecords: Number(countResult[0]?.totalRecords ?? 0)
    };
};


// =============================
//              UPDATE
// =============================

export const updatePermitAssignment = (
    updatePermitAssignment: UpdatePermitAssignmentRequest,
    connection?: PoolConnection
) => {
    const updateQuery = buildUpdatePermitAssignmentQuery(
        updatePermitAssignment
    );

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

export const deletePermitAssignment = (
    permitId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor(
        executor,
        PermitAssignmentQueries.deletePermitAssignment,
        [permitId]
    );
};
