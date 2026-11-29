/**
 * Author: Caleb Overmyer
 * Filename: appeal.queries.ts
 * Created: 2026-11-28
 */

export const appealQueries = {
    // Create
    createAppeal: `INSERT INTO appeals (appeal_status_code, appeal_text) VALUES (?, ?);`,

    // Read
    getAllAppeals: `SELECT * FROM appeals;`,
    getAppealById: `SELECT * FROM appeals WHERE appeal_id = ?;`,

    // Update
    updateAppeal: `UPDATE appeals SET appeal_status_code = ?, appeal_text = ? WHERE appeal_id = ?;`,

    // Delete
    deleteAppeal: `DELETE FROM appeals WHERE appeal_id = ?;`,
};