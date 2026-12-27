
/**
 * Author: Caleb Overmyer
 * Filename: permit-request.queries.ts
 * Created: 2026-11-29
 */

import { UpdateQuery } from "../../../types/update-query.model";
import { UpdatePermitRequestRequest } from "./permit-request.model";

export const permitRequestQueries = {
    // =============================
    //              CREATE
    // =============================

    createPermitRequest: `
        INSERT INTO permit_requests
            (permit_request_status_code, lot_id, vehicle_id, user_id)
        VALUES (?, ?, ?, ?);
    `,

    // =============================
    //              READ
    // =============================

    getAllPermitRequests: `
        SELECT *
        FROM permit_requests;
    `,

    getPermitRequestById: `
        SELECT *
        FROM permit_requests
        WHERE request_id = ?;
    `,

    getPermitRequestsByUserId: `
        SELECT *
        FROM permit_requests
        WHERE user_id = ?
        ORDER BY request_date DESC;
    `,

    // =============================
    //              UPDATE
    // =============================

    // handled by query builder

    // =============================
    //              DELETE
    // =============================

    deletePermitRequest: `
        DELETE FROM permit_requests
        WHERE request_id = ?;
    `,
};

/**
 * Builds a dynamic update query for a permit request.
 *
 * @param request - Fields to update
 * @returns UpdateQuery containing SQL and parameter values
 * @throws Error when no updateable fields are supplied
 */
export const buildUpdatePermitRequestQuery = (
    request: UpdatePermitRequestRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    if (request.permit_request_status_code !== undefined) {
        setClauses.push("permit_request_status_code = ?");
        values.push(request.permit_request_status_code);
    }

    if (setClauses.length === 0) {
        throw new Error("No fields provided to update permit request");
    }

    values.push(request.request_id);

    return {
        sql: `
            UPDATE permit_requests
            SET ${setClauses.join(", ")}
            WHERE request_id = ?;
        `,
        values
    };
};
