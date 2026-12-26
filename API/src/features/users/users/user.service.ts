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

/**
 * Get all method for Users
 * @returns a Promise for User array
 */
export const getAllUsers = async (): Promise<User[]> => {
    const users = await userDAO.readUsers();
    if (users.length === 0) {
        throw new AppError("No users found", HTTP_STATUS.NOT_FOUND);
    }

    // Role logic
    for (const user of users) {
        let assignments = await userRoleAssignmentService.getUserRoleAssignmentsByUserId(user.user_id);
        (user as User).roles = assignments.map((assignment) => 
            assignment.role_id).map((role_id) => lookupService.getRole(role_id) as string
        );
    }

    return users;
}

/**
 * Gets users by pagination parameters
 * @param page 
 * @param pageSize 
 * @returns 
 */
export const getUsersPaginated = async (page: number, pageSize: number): Promise<User[]> => {
    const users = await userDAO.readUsersPaginated(page, pageSize);
    // console.log(`SERVICE USERS: ${JSON.stringify(users)}`); // DEBUGGING
    if (users.length === 0) {
        // console.log(`[user.service][getUsersPaginated][Not Found] Throwing AppError for no users found`);
        throw new AppError("No users found", HTTP_STATUS.NOT_FOUND);
    }

    // role logic
    for (const user of users) {
        let assignments = await userRoleAssignmentService.getUserRoleAssignmentsByUserId(user.user_id);
        (user as User).roles = assignments.map((assignment) => 
            assignment.role_id).map((role_id) => lookupService.getRole(role_id) as string
        );
    }

    return users;
};

/**
 * Get by user id method for Users
 * @param user_id The user_id of the requested User
 * @returns a Promise for User array
 */
export const getUserById = async (user_id: number): Promise<User> => {
    const users: User[] = await userDAO.readUserById(user_id);
    if (users.length === 0) { // 404 response if no user found
        throw new AppError(`User with ID ${user_id} not found`, HTTP_STATUS.NOT_FOUND);
    }

    // Role logic
    for (const user of users) {
        let assignments = await userRoleAssignmentService.getUserRoleAssignmentsByUserId(user.user_id);
        (user as User).roles = assignments.map((assignment) => 
            assignment.role_id).map((role_id) => lookupService.getRole(role_id) as string
        );
    }

    return users[0];
}

/**
 * Get by Username method for Users - joins the user-credential table 
 * @param username The username associated with the requested user
 * @returns a Promise for User array
 */
export const getUserByUsername = async (username: string): Promise<User> => {
    const users = await userDAO.readUserByUsername(username);
    if (users.length === 0) { // 404 response if no user found
        throw new AppError(`User with username ${username} not found`, HTTP_STATUS.NOT_FOUND);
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

    // Role logic
    let assignments = await userRoleAssignmentService.getUserRoleAssignmentsByUserId(user.user_id);
    user.roles = assignments.map((assignment) => assignment.role_id).map((role_id) => lookupService.getRole(role_id) as string);

    return user; // return the constructed User object
}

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