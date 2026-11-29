/**
 * Author: Caleb Overmyer
 * Filename: permit-request-status-code.queries.ts
 * Created: 2026-11-29
 */

export const permitRequestStatusCodeQueries = {
    // Create
    createPermitRequestStatusCode: `INSERT INTO permit_request_status_codes (status_message) VALUES (?);`,

    // Read
    getAllPermitRequestStatusCodes: `SELECT * FROM permit_request_status_codes;`,
    getPermitRequestStatusCodeById: `SELECT * FROM permit_request_status_codes WHERE status_code = ?;`,

    // Update
    // Simple update, no QB
    updatePermitRequestStatusCode: `UPDATE permit_request_status_codes SET status_message = ? WHERE status_code = ?;`,

    // Delete
    deletePermitRequestStatusCode: `DELETE FROM permit_request_status_codes WHERE status_code = ?;`,
}