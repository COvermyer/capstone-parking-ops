/**
 * Author: Caleb Overmyer
 * Filename: citation.dao.ts
 * Created: 2026-11-28
 */

import { OkPacket, PoolConnection } from "mysql";
import { Citation, UpdateCitationRequest } from "./citation.model";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import { buildUpdateCitationQuery, citationQueries } from "./citation.queries";

// =============================
//              CREATE
// =============================
export const createCitation = async (citation: Citation, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationQueries.createCitation, 
        [
            citation.barcode,
            citation.citation_status_code,
            citation.user_id,
            citation.appeal_id,
            citation.appeal_status_code,
            citation.location_id
        ]
    );
};

// =============================
//              READ
// =============================
export const getAllCitations = (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<Citation[]>(executor, citationQueries.getAllCitations, []);
};

export const getCitationById = (citationId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<Citation[]>(executor, citationQueries.deleteCitation, [citationId]);
};

export const getCitationsByUserId = (userId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<Citation[]>(executor, citationQueries.getCitationsByUserId, [userId]);
};

export const getCitationsByVehicleId = (vehicleId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<Citation[]>(executor, citationQueries.getCitationsByVehicleId, [vehicleId]);
};


// =============================
//              UPDATE
// =============================
export const updateCitation = async (updateCitationRequest: UpdateCitationRequest, connection?: PoolConnection) => {
    const updateQuery = buildUpdateCitationQuery(updateCitationRequest);
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, updateQuery.sql, updateQuery.values);
};

// =============================
//              DELETE
// =============================
export const deleteCitation = async (citationId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationQueries.deleteCitation, [citationId]);
};
