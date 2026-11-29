/**
 * Author: Caleb Overmyer
 * Filename: vehicle-make-code.queries.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
export const vehicleMakeCodeQueries = {
    // Create
    createVehicleMakeCode: `INSERT INTO vehicle_make_codes (make_name) VALUES (?);`,

    // Read
    getAllVehicleMakeCodes: `SELECT * FROM vehicle_make_codes;`,
    getVehicleMakeCodeById: `SELECT * FROM vehicle_make_codes WHERE vehicle_make_id = ?;`,
    getVehicleMakeCodeByName: `SELECT * FROM vehicle_make_codes WHERE make_name = ?;`, // might not work since make_name is type varchar(45) in db

    // Update
    // No query builder necessary, simple update
    updateVehicleMakeCode: `UPDATE vehicle_make_codes SET make_name = ? WHERE vehicle_make_id = ?;`,

    // Delete
    deleteVehicleMakeCode: `DELETE FROM vehicle_make_codes WHERE vehicle_make_id = ?;`,
}

