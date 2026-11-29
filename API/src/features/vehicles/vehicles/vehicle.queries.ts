import { UpdateQuery } from "../../../types/update-query.model";
import { UpdateVehicleRequest } from "./vehicle.model";

export const vehicleQueries = {
    // Create
    createVehicle: `INSERT INTO vehicles (user_id, color_id, year, make_id, state_id, plate_number, vin) VALUES (?, ?, ?, ?, ?, ?, ?);`,

    // Read
    getAllVehicles: `SELECT * FROM vehicles;`,
    getVehiclesByUserId: `SELECT * FROM vehicles WHERE user_id = ?;`,
    getVehiclesById: `SELECT * FROM vehicles WHERE vehicle_id = ?;`,
    getVehiclesByPlate: `SELECT * FROM vehicles WHERE plate_number LIKE '%?%';`,
    getVehiclesByVin: `SELECT * FROM vehicles WHERE vin LIKE '%?%';`,

    // Update
    // Replaced by query builder

    // Delete
    deleteVehicle: `DELETE FROM vehicles WHERE vehicle_id = ?;`,
};

export const buildUpdateVehicleQuery = (
    request: UpdateVehicleRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];


    // vehicle id
    values.push(request.vehicle_id);
    return {
        sql: `
            UPDATE vehicles
            SET ${setClauses.join(", ")}
            WHERE vehicle_id = ?
        `,
        values
    };
};