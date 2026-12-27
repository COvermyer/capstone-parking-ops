/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.dao.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import {
    PermitAssignment,
    CreatePermitAssignmentRequest,
    UpdatePermitAssignmentRequest
} from "./permit-assignment.model";
import { buildUpdatePermitAssignmentQuery, PermitAssignmentQueries } from "./permit-assignment.queries";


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
export const getAllPermitAssignments = (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<PermitAssignment[]>(executor, PermitAssignmentQueries.getAllPermitAssignments, []);
};

export const getPermitAssignmentsById = (permitId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<PermitAssignment[]>(executor, PermitAssignmentQueries.getPermitAssignmentById, [permitId]);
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

export const getPermitAssignmentsByUserId = async (
    userId: number,
    connection?: PoolConnection
): Promise<PermitAssignment[]> => {
    const executor = getExecutor(connection);

    const rows = await executeWithExecutor<PermitAssignment[]>(
        executor,
        PermitAssignmentQueries.getPermitAssignmentsByUserId,
        [userId]
    );

    return rows;
};

// =============================
//              UPDATE
// =============================
export const UpdatePermitAssignment = (updatePermitAssignment: UpdatePermitAssignmentRequest, connection?: PoolConnection) => {
    const updateQuery = buildUpdatePermitAssignmentQuery(updatePermitAssignment);
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, updateQuery.sql, updateQuery.values);
};

// =============================
//              DELETE
// =============================
export const deletePermitAssignment = (permitId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor(executor, PermitAssignmentQueries.deletePermitAssignment, [permitId]);
};
