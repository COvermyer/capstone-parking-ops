/**
 * Author: Caleb Overmyer
 * Filename: permit-request.queries.ts
 * Created: 2026-11-29
 */
import { UpdateQuery } from "../../../types/update-query.model";
import { UpdatePermitRequestRequest } from "./permit-request.model";

export const permitRequestQueries = {
    // Create
    createPermitRequest: `INSERT INTO permit_requests (permit_request_status_code, lot_id, vehicle_id, user_id) VALUES (?, ?, ?, ?);`,

    // Read
    getAllPermitRequests: `SELECT * FROM permit_requests;`,
    getPermitRequestById: `SELECT * FROM permit_requests WHERE request_id = ?;`,

    // Update
    // QB

    // Delete
    deletePermitRequest: `DELETE FROM permit_requests WHERE request_id = ?;`,
};

export const buildUpdatePermitRequestQuery = (
    request: UpdatePermitRequestRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    // permit_request_status_code
    if (request.permit_request_status_code !== undefined) {
        setClauses.push('permit_request_status_code = ?');
        values.push(request.permit_request_status_code);
    }

    // lot_id
    if (request.lot_id !== undefined) {
        setClauses.push('lot_id = ?');
        values.push(request.permit_request_status_code);
    }

    // vehicle_id
    if (request.vehicle_id !== undefined) {
        setClauses.push('vehicle_id = ?');
        values.push(request.vehicle_id);
    }

    // user_id
    if (request.user_id !== undefined) {
        setClauses.push('user_id = ?');
        values.push(request.user_id);
    }

    // TODO: Do error handling for empty lists

    // request_id
    values.push(request.request_id);

    return ({
        sql: `
            UPDATE permit_requests
            SET ${setClauses.join(", ")}
            WHERE request_id = ?;
        `,
        values
    });
};