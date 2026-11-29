/**
 * Author: Caleb Overmyer
 * Filename: color-code.queries.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
export const colorCodeQueries = {
    // Create
    createColorCode: `INSERT INTO color_codes (color_name) VALUES (?);`,

    // Read
    getColorCodes: `SELECT * FROM color_codes;`,
    getColorCodeById: `SELECT * FROM color_codes WHERE color_id = ?;`,
    getColorCodeByName: `SELECT * FROM color_codes WHERE color_name = ?;`,

    // Update
    // Simple update, no QB
    updateColorCode: `UPDATE color_codes SET color_name = ? WHERE color_id = ?;`,

    // Delete
    deleteColorCode: `DELETE FROM color_codes WHERE color_id = ?;`
}