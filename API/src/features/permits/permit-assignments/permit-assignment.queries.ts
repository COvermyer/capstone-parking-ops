/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.queries.ts
 * Created: 2026-11-29
 */

import { UpdateQuery } from "../../../types/update-query.model";
import { UpdatePermitAssignmentRequest } from "./permit-assignment.model";

export const PermitAssignmentQueries = {
    // Create
    createPermitAssignment: `INSERT INTO permit_assignments (barcode, vehicle_id, user_id, lot_id, permit_status_code, expiration_date) VALUES (?, ?, ?, ?, ?, ?);`,

    // Read
    getAllPermitAssignments: `SELECT * FROM permit_assignments;`,
    getPermitAssignmentById: `SELECT * FROM permit_assignments WHERE permit_id = ?;`,
    getPermitAssignmentByBarcode: `SELECT * FROM permit_assignments WHERE barcode = ?;`,
    getPermitAssignmentsByUserId: `SELECT * FROM permit_assignments WHERE user_id = ? ORDER BY created DESC;`,

    // Update
    // QB

    // Delete
    deletePermitAssignment: `DELETE FROM permit_assignments WHERE permit_id = ?;`,
};

export const buildUpdatePermitAssignmentQuery = (
    request: UpdatePermitAssignmentRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    // barcode
    if (request.barcode !== undefined) {
        setClauses.push('barcode = ?');
        values.push(request.barcode);
    }

    // vehicle_id
    if (request.vehicle_id !== undefined) {
        setClauses.push('vehicle_id = ?');
        values.push(request.vehicle_id);
    }
    
    // user id
    if (request.user_id !== undefined) {
        setClauses.push('user_id = ?');
        values.push(request.user_id);
    }

    if (request.lot_id !== undefined) {
        setClauses.push('lot_id = ?');
        values.push(request.lot_id);
    }
    
    // permit status code
    if (request.permit_status_code !== undefined) {
        setClauses.push('permit_status_code = ?');
        values.push(request.permit_status_code);
    }
    
    // expiration date
    if (request.expiration_date !== undefined) {
        setClauses.push('expiration_date = ?');
        values.push(request.expiration_date);
    }

    // permit id
    values.push(request.permit_id);

    return ({
        sql: `
            UPDATE permit_assignments
            SET ${setClauses.join(", ")}
            WHERE permit_id = ?;
        `,
        values
    });
};

