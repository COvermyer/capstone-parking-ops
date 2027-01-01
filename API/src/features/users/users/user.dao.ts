
/**
 * Author: Caleb Overmyer
 * Filename: user.dao.ts
 * Created: 2025-06-10
 */

import { OkPacket, PoolConnection } from "mysql";

import {
    getExecutor,
    executeWithExecutor
} from "../../../services/mysql.connector";

import {
    CreateUserRequest,
    UpdateUserRequest,
    UserResponse
} from "./user.model";

import {
    buildUpdateUserQuery,
    userQueries,
    buildUserSearchWhere
} from "./user.queries";

import { UpdateQuery } from "../../../types/update-query.model";

import {
    UserSearchFilters
} from "./user.model";

interface UserCountRow {
    totalRecords: number;
}

/**
 * Raw database result before converting roles into an array.
 */
interface UserResponseRow extends Omit<UserResponse, "roles"> {
    roles: string | null;
}

// =============================
//              CREATE
// =============================

export const createUser = async (
    user: CreateUserRequest,
    connection?: PoolConnection
): Promise<OkPacket> => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        userQueries.createUser,
        [
            user.company_id,
            user.first_name,
            user.last_name,
            user.email,
            user.phone_number
        ]
    );
};

// =============================
//              READ
// =============================

/**
 * Convert the SQL role aggregation into a UserResponse.
 */
const mapUserResponse = (row: UserResponseRow): UserResponse => ({
    ...row,
    username: row.username ?? "",
    roles: row.roles
        ? row.roles.split(",").filter(Boolean)
        : []
});

/**
 * Retrieve all users.
 */
export const readUsers = async (
    connection?: PoolConnection
): Promise<UserResponse[]> => {
    const executor = getExecutor(connection);

    const rows = await executeWithExecutor<UserResponseRow[]>(
        executor,
        userQueries.getAllUsers,
        []
    );

    return rows.map(mapUserResponse);
};

/**
 * Retrieve users using pagination.
 */
export const readUsersPaginated = async (
    page: number,
    pageSize: number,
    connection?: PoolConnection
): Promise<UserResponse[]> => {
    const executor = getExecutor(connection);

    const rows = await executeWithExecutor<UserResponseRow[]>(
        executor,
        userQueries.getUsersPaginated,
        [pageSize, (page - 1) * pageSize]
    );

    return rows.map(mapUserResponse);
};

/**
 * Retrieve a user by ID.
 */
export const readUserById = async (
    userId: number,
    connection?: PoolConnection
): Promise<UserResponse[]> => {
    const executor = getExecutor(connection);

    const rows = await executeWithExecutor<UserResponseRow[]>(
        executor,
        userQueries.getUserById,
        [userId]
    );

    return rows.map(mapUserResponse);
};

/**
 * Retrieve a user by username.
 */
export const readUserByUsername = async (
    username: string,
    connection?: PoolConnection
): Promise<UserResponse[]> => {
    const executor = getExecutor(connection);

    const rows = await executeWithExecutor<UserResponseRow[]>(
        executor,
        userQueries.getUserByUsername,
        [username]
    );

    return rows.map(mapUserResponse);
};

/**
 * Retrieve a user by company ID.
 */
export const readUserByCompanyId = async (
    companyId: number,
    connection?: PoolConnection
): Promise<UserResponse[]> => {
    const executor = getExecutor(connection);

    const rows = await executeWithExecutor<UserResponseRow[]>(
        executor,
        userQueries.getUserByCompanyId,
        [companyId]
    );

    return rows.map(mapUserResponse);
};


/**
 * Search users with pagination and filtering.
 */
export const searchUsers = async (
    filters: UserSearchFilters,
    page: number,
    pageSize: number,
    connection?: PoolConnection
): Promise<{
    users: UserResponse[];
    totalRecords: number;
}> => {
    const executor = getExecutor(connection);

    const {
        where,
        values
    } = buildUserSearchWhere(filters);

    // Calculate pagination values.
    const limit = pageSize;
    const offset = (page - 1) * pageSize;

    // Retrieve matching users.
    const searchSql = userQueries.searchUsers.replace(
        "/* WHERE clause inserted dynamically */",
        where
    );

    const rows = await executeWithExecutor<UserResponseRow[]>(
        executor,
        searchSql,
        [
            ...values,
            limit,
            offset
        ]
    );

    // Retrieve total matching records.
    const countSql = userQueries.countSearchUsers.replace(
        "/* WHERE clause inserted dynamically */",
        where
    );

    const countRows = await executeWithExecutor<UserCountRow[]>(
        executor,
        countSql,
        values
    );

    return {
        users: rows.map(mapUserResponse),
        totalRecords: Number(countRows[0]?.totalRecords ?? 0)
    };
};



// =============================
//              UPDATE
// =============================

export const updateUser = async (
    userId: number,
    updateRequest: UpdateUserRequest,
    connection?: PoolConnection
): Promise<OkPacket> => {
    const updateQuery: UpdateQuery =
        buildUpdateUserQuery({
            ...updateRequest,
            user_id: userId
        });

    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        updateQuery.sql,
        updateQuery.values
    );
};

// =============================
//              DELETE
// =============================

export const deleteUser = async (
    userId: number,
    connection?: PoolConnection
): Promise<OkPacket> => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        userQueries.deleteUserByUserId,
        [userId]
    );
};
