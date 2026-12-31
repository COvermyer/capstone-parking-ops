/**

Author: Caleb Overmyer

Filename: citation.queries.ts

Created: 2026-11-28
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
    createCitation:         `
        INSERT INTO citations 
            (barcode,
            citation_status_code, 
            vehicle_id, 
            user_id,appeal_id, 
            appeal_status_code, 
            location_id)
        VALUES (?, ?, ?, ?, ?, ?, ?);`,

    // Read

    getAllCitations: `
        SELECT
            c.*,
            u.first_name,
            u.last_name,
            m.make_name AS make,
            s.state_name AS state,
            v.plate_number
        FROM citations c
        LEFT JOIN users u
            ON c.user_id = u.user_id
        INNER JOIN vehicles v
            ON c.vehicle_id = v.vehicle_id
        LEFT JOIN vehicle_make_codes m
            ON v.make_id = m.vehicle_make_id
        LEFT JOIN state_codes s
            ON v.state_id = s.state_id;
    `,

    getCitationById: `
        SELECT
            c.*,
            u.first_name,
            u.last_name,
            m.make_name AS make,
            s.state_name AS state,
            v.plate_number
        FROM citations c
        LEFT JOIN users u
            ON c.user_id = u.user_id
        INNER JOIN vehicles v
            ON c.vehicle_id = v.vehicle_id
        LEFT JOIN vehicle_make_codes m
            ON v.make_id = m.vehicle_make_id
        LEFT JOIN state_codes s
            ON v.state_id = s.state_id
        WHERE c.citation_id = ?;
    `,

    getCitationsByUserId: `
        SELECT
            c.*,
            u.first_name,
            u.last_name,
            m.make_name AS make,
            s.state_name AS state,
            v.plate_number
        FROM citations c
        LEFT JOIN users u
            ON c.user_id = u.user_id
        INNER JOIN vehicles v
            ON c.vehicle_id = v.vehicle_id
        LEFT JOIN vehicle_make_codes m
            ON v.make_id = m.vehicle_make_id
        LEFT JOIN state_codes s
            ON v.state_id = s.state_id
        WHERE c.user_id = ?;
    `,

    getCitationsByVehicleId: `
        SELECT
            c.*,
            u.first_name,
            u.last_name,
            m.make_name AS make,
            s.state_name AS state,
            v.plate_number
        FROM citations c
        LEFT JOIN users u
            ON c.user_id = u.user_id
        INNER JOIN vehicles v
            ON c.vehicle_id = v.vehicle_id
        LEFT JOIN vehicle_make_codes m
            ON v.make_id = m.vehicle_make_id
        LEFT JOIN state_codes s
            ON v.state_id = s.state_id
        WHERE c.vehicle_id = ?;
    `,


    // Search
    searchCitations: `
        SELECT
            c.citation_id,
            c.barcode,
            c.citation_status_code,
            c.vehicle_id,
            c.user_id,
            c.appeal_id,
            c.appeal_status_code,
            c.location_id,
            c.created,

            u.first_name,
            u.last_name,

            m.make_name AS make,
            s.state_name AS state,
            v.plate_number

        FROM citations c

        LEFT JOIN users u
            ON c.user_id = u.user_id

        INNER JOIN vehicles v
            ON c.vehicle_id = v.vehicle_id

        LEFT JOIN vehicle_make_codes m
            ON v.make_id = m.vehicle_make_id

        LEFT JOIN state_codes s
            ON v.state_id = s.state_id

        {{WHERE}}

        ORDER BY c.citation_id DESC
        LIMIT ? OFFSET ?;
    `,

    countSearchCitations: `
        SELECT COUNT(*) AS totalRecords

        FROM citations c

        LEFT JOIN users u
            ON c.user_id = u.user_id

        INNER JOIN vehicles v
            ON c.vehicle_id = v.vehicle_id

        LEFT JOIN vehicle_make_codes m
            ON v.make_id = m.vehicle_make_id

        LEFT JOIN state_codes s
            ON v.state_id = s.state_id

        {{WHERE}};
    `,

    // Delete
    deleteCitation: `
        DELETE FROM citations
        WHERE citation_id = ?;
    `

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
            "c.barcode LIKE ?",
            "CAST(c.citation_id AS CHAR) LIKE ?",
            "CAST(c.vehicle_id AS CHAR) LIKE ?",
            "CAST(c.user_id AS CHAR) LIKE ?",
            "CAST(c.appeal_id AS CHAR) LIKE ?",
            "CAST(c.location_id AS CHAR) LIKE ?",
            "u.first_name LIKE ?",
            "u.last_name LIKE ?",
            "m.make_name LIKE ?",
            "s.state_name LIKE ?",
            "v.plate_number LIKE ?"
        ];
    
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
            searchTerm
        );
    
        // Search readable citation statuses
        if (lookupIds.searchCitationStatusIds.length > 0) {
            searchConditions.push(
                `c.citation_status_code IN (${lookupIds.searchCitationStatusIds
                    .map(() => "?")
                    .join(", ")})`
            );
        
            values.push(...lookupIds.searchCitationStatusIds);
        }
    
        // Search readable appeal statuses
        if (lookupIds.searchAppealStatusIds.length > 0) {
            searchConditions.push(
                `c.appeal_status_code IN (${lookupIds.searchAppealStatusIds
                    .map(() => "?")
                    .join(", ")})`
            );
        
            values.push(...lookupIds.searchAppealStatusIds);
        }
    
        conditions.push(`(${searchConditions.join(" OR ")})`);
    }
    
    // Barcode
    if (filters.barcode) {
        conditions.push("c.barcode LIKE ?");
        values.push(`%${filters.barcode}%`);
    }
    
    // Citation ID
    if (filters.citation_id !== undefined) {
        conditions.push("c.citation_id = ?");
        values.push(filters.citation_id);
    }

    // Offense code
    if (filters.offense_code_id !== undefined) {
        conditions.push(`
            EXISTS (
                SELECT 1
                FROM citation_offenses co
                WHERE co.citation_id = c.citation_id
                  AND co.offense_code_id = ?
            )
        `);
        
        values.push(filters.offense_code_id);
    }
    
    // Citation status by readable name
    if (filters.citation_status) {
        if (lookupIds.citationStatusIds.length === 0) {
            conditions.push("1 = 0");
        } else {
            conditions.push(
                `c.citation_status_code IN (${lookupIds.citationStatusIds
                    .map(() => "?")
                    .join(", ")})`
            );
        
            values.push(...lookupIds.citationStatusIds);
        }
    }
    
    // Citation status by ID
    if (filters.citation_status_code !== undefined) {
        conditions.push("c.citation_status_code = ?");
        values.push(filters.citation_status_code);
    }
    
    // Vehicle
    if (filters.vehicle_id !== undefined) {
        conditions.push("c.vehicle_id = ?");
        values.push(filters.vehicle_id);
    }
    
    // User
    if (filters.user_id !== undefined) {
        conditions.push("c.user_id = ?");
        values.push(filters.user_id);
    }
    
    // Appeal
    if (filters.appeal_id !== undefined) {
        conditions.push("c.appeal_id = ?");
        values.push(filters.appeal_id);
    }
    
    // Appeal status
    if (filters.appeal_status_code !== undefined) {
        conditions.push("c.appeal_status_code = ?");
        values.push(filters.appeal_status_code);
    }
    
    // Location
    if (filters.location_id !== undefined) {
        conditions.push("c.location_id = ?");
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