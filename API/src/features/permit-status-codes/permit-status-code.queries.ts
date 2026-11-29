/**
 * Author: Caleb Overmyer
 * Filename: permit-status-code.queries.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
export const permitStatusCodeQueries = {
    // Create
    createPermitStatusCode: `INSERT INTO permit_status_codes (status_message) VALUES (?);`,

    // Read
    getAllPermitStatusCodes: `SELECT * FROM permit_status_codes;`,
    getPermitStatusCodeById: `SELECT * FROM permit_status_codes WHERE status_code = ?;`,

    // Update
    // Simple update, no QB
    updatePermitStatusCode: `UPDATE permit_status_codes SET status_message = ? WHERE status_code = ?;`,

    // Delete
    deletePermitStatusCode: `DELETE FROM permit_status_codes WHERE status_code = ?;`,
}