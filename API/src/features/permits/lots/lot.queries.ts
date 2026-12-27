/**
 * Author: Caleb Overmyer
 * Created: 2026-11-29
 */
import { UpdateQuery } from "../../../types/update-query.model";
import { UpdateLotRequest } from "./lot.model";

export const lotQueries = {
    // Create
    createLot: `INSERT INTO lots (lot_name, total_spaces, lot_code) VALUES (?, ?, ?);`,

    // Read
    getAllLots: `SELECT * FROM lots;`,
    getLotById: `SELECT * FROM lots WHERE lot_id = ?;`,

    // Update
    // QB

    // Delete
    deleteLot: `DELETE FROM lots WHERE lot_id = ?;`,
};

export const buildUpdateLotQuery = (
    request: UpdateLotRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    // lot_name
    if (request.lot_name !== undefined) {
        setClauses.push('lot_name = ?');
        values.push(request.lot_name);
    }

    // total_spaces
    if (request.total_spaces !== undefined) {
        setClauses.push('total_spaces = ?');
        values.push(request.total_spaces);
    }

    // lot_code
    if (request.lot_code !== undefined) {
        setClauses.push('lot_code = ?');
        values.push(request.lot_code);
    }

    if (setClauses.length === 0) {
        throw new Error("No fields provided for lot update");
    }
    
    values.push(request.lot_id);

    return ({
        sql: `
            UPDATE lots
            SET ${setClauses.join(", ")}
            WHERE lot_id = ?; 
        `,
        values
    });
};