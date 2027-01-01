import { UpdateQuery } from "../../../types/update-query.model";

import {
    UpdateVehicleRequest,
    VehicleSearchFilters
} from "./vehicle.model";

export interface VehicleLookupIds {
    searchMakeIds: number[];
    searchColorIds: number[];
    searchStateIds: number[];

    makeIds: number[];
    colorIds: number[];
    stateIds: number[];
}

export interface VehicleSearchQuery {
    whereClause: string;
    values: unknown[];
}

export const vehicleQueries = {
    // Create
    createVehicle: `
        INSERT INTO vehicles
        (user_id, color_id, year, make_id, state_id, plate_number, vin)
        VALUES (?, ?, ?, ?, ?, ?, ?);
    `,

    // Read
    getAllVehicles: `
        SELECT
            v.*,
            u.first_name,
            u.last_name
        FROM vehicles v
        LEFT JOIN users u
            ON v.user_id = u.user_id;
    `,

    getVehiclesByUserId: `
        SELECT
            v.*,
            u.first_name,
            u.last_name
        FROM vehicles v
        LEFT JOIN users u
            ON v.user_id = u.user_id
        WHERE v.user_id = ?;
    `,

    getVehiclesById: `
        SELECT
            v.*,
            u.first_name,
            u.last_name
        FROM vehicles v
        LEFT JOIN users u
            ON v.user_id = u.user_id
        WHERE v.vehicle_id = ?;
    `,

    getVehiclesByPlate: `
        SELECT
            v.*,
            u.first_name,
            u.last_name
        FROM vehicles v
        LEFT JOIN users u
            ON v.user_id = u.user_id
        WHERE v.plate_number LIKE ?;
    `,

    getVehiclesByVin: `
        SELECT
            v.*,
            u.first_name,
            u.last_name
        FROM vehicles v
        LEFT JOIN users u
            ON v.user_id = u.user_id
        WHERE v.vin LIKE ?;
    `,

    // Search
    searchVehicles: `
        SELECT
            v.*,
            u.first_name,
            u.last_name
        FROM vehicles v
        LEFT JOIN users u
            ON v.user_id = u.user_id
        {{WHERE}}
        ORDER BY v.vehicle_id DESC
        LIMIT ? OFFSET ?;
    `,

    countSearchVehicles: `
        SELECT COUNT(*) AS totalRecords
        FROM vehicles v
        LEFT JOIN users u
            ON v.user_id = u.user_id
        {{WHERE}};
    `,

    // Delete
    deleteVehicle: `
        DELETE FROM vehicles
        WHERE vehicle_id = ?;
    `
};

export const buildVehicleSearchQuery = (
    filters: VehicleSearchFilters,
    lookupIds: VehicleLookupIds
): VehicleSearchQuery => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    // General search across vehicle fields and lookup values.
    if (filters.search) {
        const searchTerm = `%${filters.search}%`;

        const searchConditions: string[] = [
            "v.plate_number LIKE ?",
            "v.vin LIKE ?",
            "CAST(v.year AS CHAR) LIKE ?"
        ];

        values.push(searchTerm, searchTerm, searchTerm);

        if (lookupIds.makeIds.length > 0) {
            searchConditions.push(
                `v.make_id IN (${lookupIds.makeIds.map(() => "?").join(", ")})`
            );
            values.push(...lookupIds.makeIds);
        }

        if (lookupIds.colorIds.length > 0) {
            searchConditions.push(
                `v.color_id IN (${lookupIds.colorIds.map(() => "?").join(", ")})`
            );
            values.push(...lookupIds.colorIds);
        }

        if (lookupIds.stateIds.length > 0) {
            searchConditions.push(
                `v.state_id IN (${lookupIds.stateIds.map(() => "?").join(", ")})`
            );
            values.push(...lookupIds.stateIds);
        }

        conditions.push(`(${searchConditions.join(" OR ")})`);
    }

    // License plate filter
    if (filters.plate_number) {
        conditions.push("v.plate_number LIKE ?");
        values.push(`%${filters.plate_number}%`);
    }

    // VIN filter
    if (filters.vin) {
        conditions.push("v.vin LIKE ?");
        values.push(`%${filters.vin}%`);
    }

    // User filter
    if (filters.user_id !== undefined) {
        conditions.push("v.user_id = ?");
        values.push(filters.user_id);
    }

    // Year filter
    if (filters.year !== undefined) {
        conditions.push("v.year = ?");
        values.push(filters.year);
    }

    // Make filter
    if (filters.make) {
        if (lookupIds.makeIds.length === 0) {
            conditions.push("1 = 0");
        } else {
            conditions.push(
                `v.make_id IN (${lookupIds.makeIds.map(() => "?").join(", ")})`
            );
            values.push(...lookupIds.makeIds);
        }
    }

    // Color filter
    if (filters.color) {
        if (lookupIds.colorIds.length === 0) {
            conditions.push("1 = 0");
        } else {
            conditions.push(
                `v.color_id IN (${lookupIds.colorIds.map(() => "?").join(", ")})`
            );
            values.push(...lookupIds.colorIds);
        }
    }

    // State filter
    if (filters.state) {
        if (lookupIds.stateIds.length === 0) {
            conditions.push("1 = 0");
        } else {
            conditions.push(
                `v.state_id IN (${lookupIds.stateIds.map(() => "?").join(", ")})`
            );
            values.push(...lookupIds.stateIds);
        }
    }

    return {
        whereClause: conditions.length > 0
            ? `WHERE ${conditions.join(" AND ")}`
            : "",
        values
    };
};

export const buildUpdateVehicleQuery = (
    request: UpdateVehicleRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    if (request.user_id !== undefined) {
        setClauses.push("user_id = ?");
        values.push(request.user_id);
    }

    if (request.color_id !== undefined) {
        setClauses.push("color_id = ?");
        values.push(request.color_id);
    }

    if (request.year !== undefined) {
        setClauses.push("year = ?");
        values.push(request.year);
    }

    if (request.make_id !== undefined) {
        setClauses.push("make_id = ?");
        values.push(request.make_id);
    }

    if (request.state_id !== undefined) {
        setClauses.push("state_id = ?");
        values.push(request.state_id);
    }

    if (request.plate_number !== undefined) {
        setClauses.push("plate_number = ?");
        values.push(request.plate_number);
    }

    if (request.vin !== undefined) {
        setClauses.push("vin = ?");
        values.push(request.vin);
    }

    values.push(request.vehicle_id);

    return {
        sql: `
            UPDATE vehicles
            SET ${setClauses.join(", ")}
            WHERE vehicle_id = ?
        `,
        values
    };
};