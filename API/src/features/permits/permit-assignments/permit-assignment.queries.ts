
/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.queries.ts
 * Created: 2026-11-29
 */

import { UpdateQuery } from "../../../types/update-query.model";

import {
    UpdatePermitAssignmentRequest,
    PermitAssignmentSearchFilters
} from "./permit-assignment.model";

export interface PermitAssignmentSearchQuery {
    whereClause: string;
    values: unknown[];
}

const permitAssignmentResponseSelect = `
    SELECT
        pa.*,

        u.first_name AS user_first_name,
        u.last_name AS user_last_name,
        u.company_id AS user_company_id,

        v.color_id AS vehicle_color_id,
        v.year AS vehicle_year,
        v.make_id AS vehicle_make_id,
        v.state_id AS vehicle_state_id,
        v.plate_number AS vehicle_plate_number,
        v.vin AS vehicle_vin,

        l.lot_code,
        l.lot_name,

        psc.status_message AS permit_status

    FROM permit_assignments pa

    INNER JOIN users u
        ON pa.user_id = u.user_id

    INNER JOIN vehicles v
        ON pa.vehicle_id = v.vehicle_id

    INNER JOIN lots l
        ON pa.lot_id = l.lot_id

    INNER JOIN permit_status_codes psc
        ON pa.permit_status_code = psc.status_code
`;

export const PermitAssignmentQueries = {
    createPermitAssignment: `
        INSERT INTO permit_assignments
            (barcode, vehicle_id, user_id, lot_id, permit_status_code, expiration_date)
        VALUES (?, ?, ?, ?, ?, ?);
    `,

    getAllPermitAssignments: `
        SELECT * FROM permit_assignments;
    `,

    getPermitAssignmentById: `
        SELECT * FROM permit_assignments WHERE permit_id = ?;
    `,

    getPermitAssignmentResponseById: `
        ${permitAssignmentResponseSelect}
        WHERE pa.permit_id = ?;
    `,

    getPermitAssignmentByBarcode: `
        SELECT * FROM permit_assignments WHERE barcode = ?;
    `,

    getPermitAssignmentsByUserId: `
        SELECT * FROM permit_assignments
        WHERE user_id = ?
        ORDER BY created DESC;
    `,

    getPermitAssignmentResponsesByUserId: `
        ${permitAssignmentResponseSelect}
        WHERE pa.user_id = ?
        ORDER BY pa.created DESC, pa.permit_id DESC;
    `,

    searchPermitAssignments: `
        ${permitAssignmentResponseSelect}
        {{WHERE}}
        ORDER BY pa.created DESC, pa.permit_id DESC
        LIMIT ? OFFSET ?;
    `,

    countSearchPermitAssignments: `
        SELECT COUNT(*) AS totalRecords
        FROM permit_assignments pa

        INNER JOIN users u
            ON pa.user_id = u.user_id

        INNER JOIN vehicles v
            ON pa.vehicle_id = v.vehicle_id

        INNER JOIN lots l
            ON pa.lot_id = l.lot_id

        INNER JOIN permit_status_codes psc
            ON pa.permit_status_code = psc.status_code

        {{WHERE}};
    `,

    updatePermitAssignment: `
        UPDATE permit_assignments
        SET {{SET_CLAUSE}}
        WHERE permit_id = ?;
    `,

    deletePermitAssignment: `
        DELETE FROM permit_assignments WHERE permit_id = ?;
    `
};

export const buildPermitAssignmentSearchQuery = (
    filters: PermitAssignmentSearchFilters
): PermitAssignmentSearchQuery => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.search) {
        const searchTerm = `%${filters.search}%`;

        conditions.push(`(
            pa.barcode LIKE ?
            OR CAST(pa.permit_id AS CHAR) LIKE ?
            OR CAST(pa.user_id AS CHAR) LIKE ?
            OR CAST(pa.vehicle_id AS CHAR) LIKE ?
            OR CAST(pa.lot_id AS CHAR) LIKE ?
            OR u.first_name LIKE ?
            OR u.last_name LIKE ?
            OR CONCAT(u.first_name, ' ', u.last_name) LIKE ?
            OR u.company_id LIKE ?
            OR v.plate_number LIKE ?
            OR CAST(v.year AS CHAR) LIKE ?
            OR l.lot_code LIKE ?
            OR l.lot_name LIKE ?
        )`);

        values.push(
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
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

    if (filters.barcode) {
        conditions.push("pa.barcode LIKE ?");
        values.push(`%${filters.barcode}%`);
    }

    if (filters.permit_id !== undefined) {
        conditions.push("pa.permit_id = ?");
        values.push(filters.permit_id);
    }

    if (filters.user_id !== undefined) {
        conditions.push("pa.user_id = ?");
        values.push(filters.user_id);
    }

    if (filters.vehicle_id !== undefined) {
        conditions.push("pa.vehicle_id = ?");
        values.push(filters.vehicle_id);
    }

    if (filters.lot_id !== undefined) {
        conditions.push("pa.lot_id = ?");
        values.push(filters.lot_id);
    }

    if (filters.permit_status_code !== undefined) {
        conditions.push("pa.permit_status_code = ?");
        values.push(filters.permit_status_code);
    }

    if (filters.expiration_date) {
        conditions.push("DATE(pa.expiration_date) = ?");
        values.push(filters.expiration_date);
    }

    return {
        whereClause: conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "",
        values
    };
};

export const buildUpdatePermitAssignmentQuery = (
    request: UpdatePermitAssignmentRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    if (request.barcode !== undefined) {
        setClauses.push("barcode = ?");
        values.push(request.barcode);
    }

    if (request.vehicle_id !== undefined) {
        setClauses.push("vehicle_id = ?");
        values.push(request.vehicle_id);
    }

    if (request.user_id !== undefined) {
        setClauses.push("user_id = ?");
        values.push(request.user_id);
    }

    if (request.lot_id !== undefined) {
        setClauses.push("lot_id = ?");
        values.push(request.lot_id);
    }

    if (request.permit_status_code !== undefined) {
        setClauses.push("permit_status_code = ?");
        values.push(request.permit_status_code);
    }

    if (request.expiration_date !== undefined) {
        setClauses.push("expiration_date = ?");
        values.push(request.expiration_date);
    }

    if (setClauses.length === 0) {
        throw new Error(
            "No permit assignment fields were provided for update."
        );
    }

    values.push(request.permit_id);

    return {
        sql: PermitAssignmentQueries.updatePermitAssignment.replace(
            "{{SET_CLAUSE}}",
            setClauses.join(", ")
        ),
        values
    };
};
