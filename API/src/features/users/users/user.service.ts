
/**
 * Author: Caleb Overmyer
 * Filename: user.service.ts
 * Created: 07/10/2026
 * Last Updated: 12/27/2026
 */

import * as userDAO from "./user.dao";
import * as userRoleAssignmentService from "../user-role-assignments/user-role-assignment.service";
import * as userCredentialService from "../user-credentials/user-credential.service";

import lookupService from "../../../services/lookup.service";

import {
    UserResponse,
    CreateUserRequest,
    UpdateUserRequest
} from "./user.model";

import {
    UserSearchFilters,
    PaginatedUserResponse
} from "./user.model";

import { OkPacket, PoolConnection } from "mysql";
import { transaction } from "../../../services/mysql.connector";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

// =============================
//              READ
// =============================

/**
 * Attaches the username and role codes to a user.
 *
 * @param user The user whose response should be populated.
 * @returns The user with username and populated roles.
 */
const populateUserResponse = async (
    user: UserResponse
): Promise<UserResponse> => {
    const assignments =
        await userRoleAssignmentService.getUserRoleAssignmentsByUserId(
            user.user_id
        );

    user.roles = assignments
        .map((assignment) => lookupService.getRole(assignment.role_id))
        .filter((role): role is string => typeof role === "string");

    return user;
};

/**
 * Attaches role codes to multiple users.
 *
 * @param users The users whose responses should be populated.
 * @returns Users with populated roles.
 */
const populateUsersResponses = async (
    users: UserResponse[]
): Promise<UserResponse[]> => {
    return Promise.all(users.map(populateUserResponse));
};

/**
 * Get all users.
 * Returns an empty array if no users exist.
 */
export const getAllUsers = async (): Promise<UserResponse[]> => {
    const users = await userDAO.readUsers();

    return populateUsersResponses(users);
};

/**
 * Get users by pagination parameters.
 * Returns an empty array if no users exist on the requested page.
 */
export const getUsersPaginated = async (
    page: number,
    pageSize: number
): Promise<UserResponse[]> => {
    if (
        !Number.isInteger(page) ||
        page <= 0 ||
        !Number.isInteger(pageSize) ||
        pageSize <= 0
    ) {
        throw new AppError(
            "Invalid pagination parameters.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const users = await userDAO.readUsersPaginated(
        page,
        pageSize
    );

    return populateUsersResponses(users);
};

/**
 * Get a user by ID.
 * Throws NOT_FOUND if the user does not exist.
 */
export const getUserById = async (
    userId: number
): Promise<UserResponse> => {
    if (!Number.isInteger(userId) || userId <= 0) {
        throw new AppError(
            "Invalid user ID.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const users = await userDAO.readUserById(userId);

    if (users.length === 0) {
        throw new AppError(
            `User with ID ${userId} not found.`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return populateUserResponse(users[0]);
};

/**
 * Get a user by username.
 * Throws NOT_FOUND if the user does not exist.
 */
export const getUserByUsername = async (
    username: string
): Promise<UserResponse> => {
    if (!username || !username.trim()) {
        throw new AppError(
            "Username is required.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const users = await userDAO.readUserByUsername(
        username.trim()
    );

    if (users.length === 0) {
        throw new AppError(
            `User with username ${username} not found.`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return populateUserResponse(users[0]);
};




/**
 * Search users with filtering and pagination.
 *
 * Validates pagination parameters, normalizes search filters,
 * retrieves matching users, and constructs pagination metadata.
 */
export const searchUsers = async (
    page: number,
    pageSize: number,
    filters: UserSearchFilters = {}
): Promise<PaginatedUserResponse> => {

    // Validate pagination parameters.
    if (
        !Number.isInteger(page) ||
        page <= 0 ||
        !Number.isInteger(pageSize) ||
        pageSize <= 0 ||
        pageSize > 100
    ) {
        throw new AppError(
            "Invalid pagination parameters. Page must be positive and pageSize must be between 1 and 100.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    // Validate company ID as a string.
    if (filters.company_id !== undefined) {
        if (
            typeof filters.company_id !== "string" ||
            filters.company_id.length > 15
        ) {
            throw new AppError(
                "Invalid company ID filter. Company ID must be a string of no more than 15 characters.",
                HTTP_STATUS.BAD_REQUEST
            );
        }
    }

    // Normalize and sanitize search filters.
    const normalizedFilters = Object.fromEntries(
        Object.entries(filters)
            .map(([key, value]) => [
                key,
                typeof value === "string"
                    ? value.trim()
                    : value
            ])
            .filter(([, value]) =>
                value !== undefined && value !== ""
            )
    ) as UserSearchFilters;

    // Retrieve matching users and total record count.
    const result = await userDAO.searchUsers(
        normalizedFilters,
        page,
        pageSize
    );

    // Calculate pagination metadata.
    const totalPages = Math.ceil(
        result.totalRecords / pageSize
    );

    return {
        users: result.users,
        pagination: {
            page,
            pageSize,
            totalRecords: result.totalRecords,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1 && totalPages > 0
        }
    };
};




// =============================
//             CREATE
// =============================

/**
 * Creates a user, their credentials, and their default role assignment.
 *
 * If a connection is supplied, the operation participates in the
 * existing transaction. Otherwise, a new transaction is created.
 */
export const createUser = async (
    request: CreateUserRequest,
    connection?: PoolConnection
): Promise<OkPacket> => {

    // An existing transaction owns this connection.
    if (connection) {
        return createUserInternal(request, connection);
    }

    // Otherwise, create and manage a new transaction.
    try {
        return await transaction(async (transactionConnection) => {
            return createUserInternal(
                request,
                transactionConnection
            );
        });
    } catch (error) {
        console.error(
            "[user.service][createUser] Transaction failed:",
            error instanceof Error ? error.message : error
        );

        throw error;
    }
};

/**
 * Performs user creation using an existing database connection.
 *
 * This method does not begin, commit, roll back, or release transactions.
 * Transaction management belongs to the calling method.
 */
const createUserInternal = async (
    request: CreateUserRequest,
    connection: PoolConnection
): Promise<OkPacket> => {

    const defaultRoles = ["USER"];

    // Prepare the user record.
    const user = {
        company_id: request.company_id,
        first_name: request.first_name,
        last_name: request.last_name,
        email: request.email,
        phone_number: request.phone_number
    };

    // Create the user.
    const userResult = await userDAO.createUser(
        user as CreateUserRequest,
        connection
    );

    const userId = userResult.insertId;

    if (!userId) {
        throw new AppError(
            "Failed to create user.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    // Create credentials.
    await userCredentialService.createUserCredential(
        userId,
        request.username,
        request.password,
        connection
    );

    // Assign default roles.
    for (const role of defaultRoles) {
        const roleId = lookupService.getRoleId(role);

        await userRoleAssignmentService.createUserRoleAssignment(
            {
                user_id: userId,
                role_id: roleId
            },
            connection
        );
    }

    return userResult;
};

// =============================
//             UPDATE
// =============================

/**
 * Updates a user.
 *
 * Verifies that the user exists before performing the update.
 */
export const updateUser = async (
    userId: number,
    request: UpdateUserRequest,
    connection?: PoolConnection
): Promise<OkPacket> => {

    if (!Number.isInteger(userId) || userId <= 0) {
        throw new AppError(
            "Invalid user ID.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const users = await userDAO.readUserById(
        userId,
        connection
    );

    if (users.length === 0) {
        throw new AppError(
            `User with ID ${userId} not found.`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return await userDAO.updateUser(
        userId,
        request,
        connection
    );
};

// =============================
//             DELETE
// =============================

/**
 * Deletes a user.
 *
 * NOTE: This currently only deletes the user record.
 * Credential and role-assignment cleanup will be handled in a
 * future transactional refactor.
 */
export const deleteUser = async (
    userId: number,
    connection?: PoolConnection
): Promise<OkPacket> => {

    if (!Number.isInteger(userId) || userId <= 0) {
        throw new AppError(
            "Invalid user ID.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const users = await userDAO.readUserById(
        userId,
        connection
    );

    if (users.length === 0) {
        throw new AppError(
            `User with ID ${userId} not found.`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return await userDAO.deleteUser(
        userId,
        connection
    );
};
