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

    // user_id
    if (request.user_id !== undefined) {
        setClauses.push('user_id = ?');
        values.push(request.user_id);
    }

    // color_id
    if (request.color_id !== undefined) {
        setClauses.push('color_id = ?');
        values.push(request.color_id);
    }

    // year
    if (request.year !== undefined) {
        setClauses.push('year = ?');
        values.push(request.year);
    }

    // make_id
    if (request.make_id !== undefined) {
        setClauses.push('make_id = ?');
        values.push(request.make_id);
    }

    // state_id
    if (request.state_id !== undefined) {
        setClauses.push('state_id = ?');
        values.push(request.state_id);
    }

    // plate_number
    if (request.plate_number !== undefined) {
        setClauses.push('plate_number = ?');
        values.push(request.plate_number);
    }

    // vin
    if (request.vin !== undefined) {
        setClauses.push('vin = ?');
        values.push(request.vin);
    }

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