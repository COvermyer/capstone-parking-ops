/**
 * Author: Caleb Overmyer
 * Filename: citation.queries.ts
 * Created: 2026-11-28
 */

import { UpdateQuery } from "../../../types/update-query.model";
import { UpdateCitationRequest } from "./citation.model";

export const citationQueries = {
    // Create
    createCitation: `
        INSERT INTO citations
        (
            barcode,
            citation_status_code,
            vehicle_id,
            user_id,
            appeal_id,
            appeal_status_code,
            location_id
        )
        VALUES (?, ?, ?, ?, ?, ?, ?);
    `,

    // Read
    getAllCitations: `SELECT * FROM citations;`,
    getCitationById: `SELECT * FROM citations WHERE citation_id = ?;`,
    getCitationsByUserId: `SELECT * FROM citations WHERE user_id = ?;`,
    getCitationsByVehicleId: `SELECT * FROM citations WHERE vehicle_id = ?;`,

    // Update - QB

    // Delete
    deleteCitation: `DELETE FROM citations WHERE citation_id = ?;`,
};

export const buildUpdateCitationQuery = (
    request: UpdateCitationRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    // barcode?: string;
    if (request.barcode !== undefined) {
        setClauses.push('barcode = ?');
        values.push(request.barcode);
    }

    // citation_status_code?: string;
    if (request.citation_status_code !== undefined) {
        setClauses.push('citation_status_code = ?');
        values.push(request.citation_status_code);
    }

    // user_id?: number;
    if (request.user_id !== undefined) {
        setClauses.push('user_id = ?');
        values.push(request.user_id);
    }

    // appeal_id?: number;
    if (request.appeal_id !== undefined) {
        setClauses.push('appeal_id = ?');
        values.push(request.appeal_id);
    }

    // appeal_status_code?: number;
    if (request.appeal_status_code !== undefined) {
        setClauses.push('appeal_status_code = ?');
        values.push(request.appeal_status_code);
    }

    // location_id?: number;
    if (request.location_id !== undefined) {
        setClauses.push('location_id = ?');
        values.push(request.location_id);
    }

    // vehicle_id?: number;
    if (request.vehicle_id !== undefined) {
        setClauses.push('vehicle_id = ?');
        values.push(request.vehicle_id);
    }

    // citation id
    values.push(request.citation_id);

    return ({
        sql: `
            UPDATE citations
            SET ${setClauses.join(", ")}
            WHERE citation_id = ?;
        `,
        values
    });
};