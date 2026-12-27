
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

    // =============================
    //         SEARCH/PAGINATION
    // =============================

    searchPermitRequests: `
        SELECT
            pr.*,
            u.first_name AS user_first_name,
            u.last_name AS user_last_name,
            u.company_id AS user_company_id
        FROM permit_requests pr
        INNER JOIN users u ON pr.user_id = u.user_id
        {{WHERE}}
        ORDER BY pr.request_date DESC, pr.request_id DESC
        LIMIT ? OFFSET ?;
    `,

    countSearchPermitRequests: `
        SELECT COUNT(*) AS totalRecords
        FROM permit_requests pr
        INNER JOIN users u ON pr.user_id = u.user_id
        {{WHERE}};
    `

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


import { PermitRequestSearchFilters } from "./permit-request.model";

export interface PermitRequestSearchQuery {
    whereClause: string;
    values: unknown[];
}

export const buildPermitRequestSearchQuery = (
    filters: PermitRequestSearchFilters
): PermitRequestSearchQuery => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.search) {
        const searchTerm = `%${filters.search}%`;

        conditions.push(`(
            CAST(pr.request_id AS CHAR) LIKE ?
            OR CAST(pr.user_id AS CHAR) LIKE ?
            OR CAST(pr.vehicle_id AS CHAR) LIKE ?
            OR CAST(pr.lot_id AS CHAR) LIKE ?
            OR u.first_name LIKE ?
            OR u.last_name LIKE ?
            OR CONCAT(u.first_name, ' ', u.last_name) LIKE ?
            OR u.company_id LIKE ?
        )`);

        values.push(
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm
        );
    }

    if (filters.request_id !== undefined) {
        conditions.push("pr.request_id = ?");
        values.push(filters.request_id);
    }

    if (filters.user_id !== undefined) {
        conditions.push("pr.user_id = ?");
        values.push(filters.user_id);
    }

    if (filters.vehicle_id !== undefined) {
        conditions.push("pr.vehicle_id = ?");
        values.push(filters.vehicle_id);
    }

    if (filters.lot_id !== undefined) {
        conditions.push("pr.lot_id = ?");
        values.push(filters.lot_id);
    }

    if (filters.permit_request_status_code !== undefined) {
        conditions.push("pr.permit_request_status_code = ?");
        values.push(filters.permit_request_status_code);
    }

    if (filters.request_date !== undefined) {
        conditions.push("DATE(pr.request_date) = ?");
        values.push(filters.request_date);
    }

    return {
        whereClause: conditions.length > 0
            ? `WHERE ${conditions.join(" AND ")}`
            : "",
        values
    };
};
