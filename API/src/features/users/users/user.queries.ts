
/**
 * Author: Caleb Overmyer
 * Filename: user.queries.ts
 * Created: 07/10/2026
 */

import { UpdateQuery } from "../../../types/update-query.model";
import { UpdateUserRequest } from "./user.model";

/**
 * Shared SELECT used to retrieve a user with username and role names.
 */
const userResponseSelect = `
    SELECT
        u.user_id,
        u.company_id,
        u.first_name,
        u.last_name,
        u.email,
        u.phone_number,
        u.created,
        c.username,
        GROUP_CONCAT(
            DISTINCT rc.role_name
            ORDER BY rc.role_name
            SEPARATOR ','
        ) AS roles
    FROM users u
    LEFT JOIN user_credentials c
        ON u.user_id = c.user_id
    LEFT JOIN user_role_assignments ura
        ON u.user_id = ura.user_id
    LEFT JOIN user_role_codes rc
        ON ura.role_id = rc.role_id
`;

export const userQueries = {
    // Create
    createUser: `
        INSERT INTO users
            (company_id, first_name, last_name, email, phone_number)
        VALUES (?, ?, ?, ?, ?);
    `,

    // Read
    getAllUsers: `
        ${userResponseSelect}
        GROUP BY u.user_id, c.username
        ORDER BY u.user_id ASC;
    `,

    getUsersPaginated: `
        ${userResponseSelect}
        GROUP BY u.user_id, c.username
        ORDER BY u.user_id ASC
        LIMIT ? OFFSET ?;
    `,

    getUserById: `
        ${userResponseSelect}
        WHERE u.user_id = ?
        GROUP BY u.user_id, c.username;
    `,

    getUserByUsername: `
        ${userResponseSelect}
        WHERE c.username = ?
        GROUP BY u.user_id, c.username;
    `,

    getUserByCompanyId: `
        ${userResponseSelect}
        WHERE u.company_id = ?
        GROUP BY u.user_id, c.username;
    `,

    // Delete
    deleteUserByUserId: `
        DELETE FROM users
        WHERE user_id = ?;
    `
};

/**
 * Build a partial user update query.
 */
export const buildUpdateUserQuery = (
    request: UpdateUserRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    if (request.company_id !== undefined) {
        setClauses.push("company_id = ?");
        values.push(request.company_id);
    }

    if (request.first_name !== undefined) {
        setClauses.push("first_name = ?");
        values.push(request.first_name);
    }

    if (request.last_name !== undefined) {
        setClauses.push("last_name = ?");
        values.push(request.last_name);
    }

    if (request.email !== undefined) {
        setClauses.push("email = ?");
        values.push(request.email);
    }

    if (request.phone_number !== undefined) {
        setClauses.push("phone_number = ?");
        values.push(request.phone_number);
    }

    if (setClauses.length === 0) {
        throw new Error("Empty user update query.");
    }

    values.push(request.user_id);

    return {
        sql: `
            UPDATE users
            SET ${setClauses.join(", ")}
            WHERE user_id = ?;
        `,
        values
    };
};
