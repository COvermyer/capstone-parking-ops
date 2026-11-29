/**
 * Author: Caleb Overmyer
 * Filename: user-role-code.queries.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
export const userRoleCodeQueries = {
    // Create
    createUserRoleCode: `INSERT INTO user_role_codes (role_name) VALUES (?);`,

    // Read
    getAllUserRoles: 'SELECT * FROM user_role_codes',
    getUserRoleById: 'SELECT * FROM user_role_codes WHERE role_id = ?',

    // Update
    // Simple update, no QB
    updateUserRoleCode: `UPDATE user_role_codes SET role_name = ? WHERE role_id = ?;`,

    // Delete
    deleteUserRoleCode: `DELETE FROM user_role_codes WHERE role_id = ?;`,
};