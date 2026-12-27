
/**
 * Author: Caleb Overmyer
 * Filename: citation.queries.ts
 * Created: 2026-11-28
 */

import { UpdateQuery } from "../../../types/update-query.model";

import {
    UpdateCitationRequest,
    CitationSearchFilters
} from "./citation.model";

export interface CitationLookupIds {
    searchCitationStatusIds: number[];
    searchAppealStatusIds: number[];
    citationStatusIds: number[];
}

export interface CitationSearchQuery {
    whereClause: string;
    values: unknown[];
}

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

    // Search
    searchCitations: `
        SELECT *
        FROM citations
        {{WHERE}}
        ORDER BY citation_id DESC
        LIMIT ? OFFSET ?;
    `,

    countSearchCitations: `
        SELECT COUNT(*) AS totalRecords
        FROM citations
        {{WHERE}};
    `,

    // Delete
    deleteCitation: `DELETE FROM citations WHERE citation_id = ?;`
};

export const buildCitationSearchQuery = (
    filters: CitationSearchFilters,
    lookupIds: CitationLookupIds
): CitationSearchQuery => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    // General search
    if (filters.search) {
        const searchTerm = `%${filters.search}%`;

        const searchConditions: string[] = [
            "barcode LIKE ?",
            "CAST(citation_id AS CHAR) LIKE ?",
            "CAST(vehicle_id AS CHAR) LIKE ?",
            "CAST(user_id AS CHAR) LIKE ?",
            "CAST(appeal_id AS CHAR) LIKE ?",
            "CAST(location_id AS CHAR) LIKE ?"
        ];

        values.push(
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm
        );

        // Search readable citation statuses.
        if (lookupIds.searchCitationStatusIds.length > 0) {
            searchConditions.push(
                `citation_status_code IN (${lookupIds.searchCitationStatusIds
                    .map(() => "?")
                    .join(", ")})`
            );

            values.push(...lookupIds.searchCitationStatusIds);
        }

        // Search readable appeal statuses.
        if (lookupIds.searchAppealStatusIds.length > 0) {
            searchConditions.push(
                `appeal_status_code IN (${lookupIds.searchAppealStatusIds
                    .map(() => "?")
                    .join(", ")})`
            );

            values.push(...lookupIds.searchAppealStatusIds);
        }

        conditions.push(`(${searchConditions.join(" OR ")})`);
    }

    // Barcode
    if (filters.barcode) {
        conditions.push("barcode LIKE ?");
        values.push(`%${filters.barcode}%`);
    }

    // Citation ID
    if (filters.citation_id !== undefined) {
        conditions.push("citation_id = ?");
        values.push(filters.citation_id);
    }

    // Citation status by readable name
    if (filters.citation_status) {
        if (lookupIds.citationStatusIds.length === 0) {
            conditions.push("1 = 0");
        } else {
            conditions.push(
                `citation_status_code IN (${lookupIds.citationStatusIds
                    .map(() => "?")
                    .join(", ")})`
            );

            values.push(...lookupIds.citationStatusIds);
        }
    }

    // Citation status by ID
    if (filters.citation_status_code !== undefined) {
        conditions.push("citation_status_code = ?");
        values.push(filters.citation_status_code);
    }

    // Vehicle
    if (filters.vehicle_id !== undefined) {
        conditions.push("vehicle_id = ?");
        values.push(filters.vehicle_id);
    }

    // User
    if (filters.user_id !== undefined) {
        conditions.push("user_id = ?");
        values.push(filters.user_id);
    }

    // Appeal
    if (filters.appeal_id !== undefined) {
        conditions.push("appeal_id = ?");
        values.push(filters.appeal_id);
    }

    // Appeal status
    if (filters.appeal_status_code !== undefined) {
        conditions.push("appeal_status_code = ?");
        values.push(filters.appeal_status_code);
    }

    // Location
    if (filters.location_id !== undefined) {
        conditions.push("location_id = ?");
        values.push(filters.location_id);
    }

    return {
        whereClause: conditions.length > 0
            ? `WHERE ${conditions.join(" AND ")}`
            : "",
        values
    };
};

export const buildUpdateCitationQuery = (
    request: UpdateCitationRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    if (request.barcode !== undefined) {
        setClauses.push("barcode = ?");
        values.push(request.barcode);
    }

    if (request.citation_status_code !== undefined) {
        setClauses.push("citation_status_code = ?");
        values.push(request.citation_status_code);
    }

    if (request.user_id !== undefined) {
        setClauses.push("user_id = ?");
        values.push(request.user_id);
    }

    if (request.appeal_id !== undefined) {
        setClauses.push("appeal_id = ?");
        values.push(request.appeal_id);
    }

    if (request.appeal_status_code !== undefined) {
        setClauses.push("appeal_status_code = ?");
        values.push(request.appeal_status_code);
    }

    if (request.location_id !== undefined) {
        setClauses.push("location_id = ?");
        values.push(request.location_id);
    }

    if (request.vehicle_id !== undefined) {
        setClauses.push("vehicle_id = ?");
        values.push(request.vehicle_id);
    }

    values.push(request.citation_id);

    return {
        sql: `
            UPDATE citations
            SET ${setClauses.join(", ")}
            WHERE citation_id = ?;
        `,
        values
    };
};
