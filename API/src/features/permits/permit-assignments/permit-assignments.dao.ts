/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.dao.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import { PermitAssignment, UpdatePermitAssignmentRequest } from "./permit-assignment.model";
import { buildUpdatePermitAssignmentQuery, PermitAssignmentQueries } from "./permit-assignment.queries";


// =============================
//              CREATE
// =============================
export const createPermitAssignment = (permitAssignment: PermitAssignment, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, PermitAssignmentQueries.createPermitAssignment, 
        [
            permitAssignment.barcode,
            permitAssignment.vehicle_id, 
            permitAssignment.user_id, 
            permitAssignment.lot_id, 
            permitAssignment.permit_status_code, 
            permitAssignment.expiration_date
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
