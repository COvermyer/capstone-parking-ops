/**
 * Author: Caleb Overmyer
 * Filename: enforced-location.queries.ts
 * Created: 2026-11-28
 */

export const enforcedLocationQueries = {
    // Create
    createEnforcedLocation: `INSERT INTO enforced_locations (location_name, location_number) VALUES (?, ?);`,

    // Read
    getAllEnforcedLocations: `SELECT * FROM enforced_locations;`,
    getEnforcedLocationById: `SELECT * FROM enforced_locations WHERE location_id = ?;`,

    // Update
    updateEnforcedLocation: `UPDATE enforced_locations SET location_name = ?, location_number = ? WHERE location_id = ?;`,

    // Delete
    deleteEnforcedLocation: `DELETE FROM enforced_locations WHERE location_id = ?;`,
};