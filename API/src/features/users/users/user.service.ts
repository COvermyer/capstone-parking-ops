/**
 * Author: Caleb Overmyer
 * Filename: user.service.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
import * as userDAO from './user.dao';
import * as userRoleAssignmentService from '../user-role-assignments/user-role-assignment.service';
import * as userCredentialService from '../user-credentials/user-credential.service';
import * as passwordService from '../../../services/password.service';
import lookupService from '../../../services/lookup.service';
import { User, CreateUserRequest, UpdateUserRequest } from './user.model';
import { OkPacket, PoolConnection } from 'mysql';
import { transaction } from '../../../services/mysql.connector';
import { HTTP_STATUS } from '../../../common/errors/error-codes';
import { AppError } from '../../../common/errors/app.error';

// =============================
//              READ
// =============================

/**
 * Attaches role codes to a user.
 * @param user The user whose roles should be populated.
 * @returns The user with populated roles.
 */
const populateUserRoles = async (user: User): Promise<User> => {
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
 * @param users The users whose roles should be populated.
 * @returns Users with populated roles.
 */
const populateUsersRoles = async (users: User[]): Promise<User[]> => {
    return Promise.all(users.map(populateUserRoles));
};

/**
 * Get all users.
 * Returns an empty array if no users exist.
 */
export const getAllUsers = async (): Promise<User[]> => {
    const users = await userDAO.readUsers();

    return populateUsersRoles(users);
};

/**
 * Gets users by pagination parameters.
 * Returns an empty array if no users exist on the requested page.
 */
export const getUsersPaginated = async (
    page: number,
    pageSize: number
): Promise<User[]> => {
    const users = await userDAO.readUsersPaginated(page, pageSize);

    return populateUsersRoles(users);
};

/**
 * Get a user by ID.
 * Throws NOT_FOUND if the user does not exist.
 */
export const getUserById = async (
    user_id: number
): Promise<User> => {
    const users: User[] = await userDAO.readUserById(user_id);

    if (users.length === 0) {
        throw new AppError(
            `User with ID ${user_id} not found`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return populateUserRoles(users[0]);
};

/**
 * Get a user by username.
 * Joins the user-credential table.
 * Throws NOT_FOUND if the user does not exist.
 */
export const getUserByUsername = async (
    username: string
): Promise<User> => {
    const users = await userDAO.readUserByUsername(username);

    if (users.length === 0) {
        throw new AppError(
            `User with username ${username} not found`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    const user: User = {
        user_id: users[0].user_id,
        company_id: users[0].company_id,
        first_name: users[0].first_name,
        last_name: users[0].last_name,
        email: users[0].email,
        phone_number: users[0].phone_number,
        created: users[0].created,
        roles: []
    };

    return populateUserRoles(user);
};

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

    // console.log('[user.service][createUser] Starting user creation');

    // An existing transaction owns this connection.
    if (connection) {
        // console.log('[user.service][createUser] Using existing transaction');

        return createUserInternal(request, connection);
    }

    // Otherwise, create and manage a new transaction.
    // console.log('[user.service][createUser] Requesting new transaction');

    try {
        const result = await transaction(async (transactionConnection) => {

            // console.log('[user.service][createUser] Transaction acquired');

            return createUserInternal(
                request,
                transactionConnection
            );
        });

        // console.log('[user.service][createUser] Transaction completed');

        return result;

    } catch (error) {
        console.error(
            '[user.service][createUser] Transaction failed:',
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

    const defaultRoles = ['USER'];

    // Prepare user record.
    const user: User = {
        user_id: -1,
        company_id: request.company_id,
        first_name: request.first_name,
        last_name: request.last_name,
        email: request.email,
        phone_number: request.phone_number,
        roles: defaultRoles,
    };

    // console.log('[user.service][createUserInternal] Creating user record');

    // Create user.
    const userResult = await userDAO.createUser(
        {
            ...user,
            created: '',
        },
        connection
    );

    const userId = userResult.insertId;

    if (!userId) {
        throw new AppError(
            'Failed to create user',
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    // console.log(
    //     `[user.service][createUserInternal] User record created: ${userId}`
    // );

    // Create credentials.
    // console.log(
    //     `[user.service][createUserInternal] Creating credentials for user: ${userId}`
    // );

    await userCredentialService.createUserCredential(
        userId,
        request.username,
        request.password,
        connection
    );

    // console.log(
    //     '[user.service][createUserInternal] Credentials created'
    // );

    // Assign default roles.
    for (const role of defaultRoles) {

        // console.log(
        //     `[user.service][createUserInternal] Resolving role: ${role}`
        // );

        const roleId = lookupService.getRoleId(role);

        // console.log(
        //     `[user.service][createUserInternal] Assigning role ${roleId} to user ${userId}`
        // );

        await userRoleAssignmentService.createUserRoleAssignment(
            {
                user_id: userId,
                role_id: roleId,
            },
            connection
        );

        // console.log(
        //     `[user.service][createUserInternal] Role assigned: ${role}`
        // );
    }

    // console.log(
    //     `[user.service][createUserInternal] User creation completed: ${userId}`
    // );

    return userResult;
};

/**
 * Updates a user
 * @param user_id 
 * @param user 
 * @returns 
 */
export const updateUser = async (user_id: number, request: UpdateUserRequest, connection?: PoolConnection) : Promise<OkPacket> => {
    const user = await userDAO.readUserById(user_id, connection);  // check the user exists first
    if (user.length === 0) {
        throw new AppError(`User with ID ${user_id} not found`, HTTP_STATUS.NOT_FOUND);
    }
    return await userDAO.updateUser(user_id, request, connection);
};

/**
 * Deletes a user
 * FIXME: needs to be refactored to handle deletion of user-credentials and user-role-assignments in a transaction. Currently, it only deletes the user record.
 * Fails on any dependencies due to foreign key constraints. This is a known issue and will be addressed in a future update.
 * @param user_id 
 * @returns 
 */
export const deleteUser = async (user_id: number, connection?: PoolConnection) : Promise<OkPacket> => {
    const user = await userDAO.readUserById(user_id, connection);  // check the user exists first
    if (user.length === 0) {
        throw new AppError(`User with ID ${user_id} not found`, HTTP_STATUS.NOT_FOUND);
    }
    return await userDAO.deleteUser(user_id, connection);
};

// const deleteUserInternal = // TODO: Add transaction logic to delete user for credentials