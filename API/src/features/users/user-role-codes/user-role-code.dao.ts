/**
 * Author: Caleb Overmyer
 * Filename: user-role-code.dao.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
import { OkPacket, PoolConnection } from 'mysql';
import { getExecutor, executeWithExecutor } from '../../../services/mysql.connector';
import { UserRoleCode } from './user-role-code.model';
import { userRoleCodeQueries } from './user-role-code.queries';

// =============================
//              CREATE
// =============================
/**
 * 
 * @param userRoleCode 
 * @param connection 
 * @returns 
 */
export const createUserRoleCode = async (userRoleCode: UserRoleCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, userRoleCodeQueries.createUserRoleCode, [userRoleCode.role_name]);
};

// =============================
//              READ
// =============================
/**
 * 
 * @returns 
 */
export const readUserRoleCodes = async (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<UserRoleCode[]>(executor, userRoleCodeQueries.getAllUserRoles, []);
}

/**
 * 
 * @param role_id 
 * @returns 
 */
export const readUserRoleCodesById = async (role_id: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<UserRoleCode[]>(executor, userRoleCodeQueries.getUserRoleById, [role_id]);
}

// =============================
//              UPDATE
// =============================
/**
 * 
 * @param userRoleCode 
 * @param connection 
 * @returns 
 */
export const updateUserRoleCode = async (userRoleCode: UserRoleCode,connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, userRoleCodeQueries.updateUserRoleCode, [userRoleCode.role_name]);
};

// =============================
//              DELETE
// =============================
/**
 * 
 * @param roleCodeId 
 * @param connection 
 * @returns 
 */
export const deleteUserRoleCode = async (roleCodeId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, userRoleCodeQueries.deleteUserRoleCode, [roleCodeId]);
};