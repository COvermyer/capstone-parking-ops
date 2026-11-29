/**
 * Author: Caleb Overmyer
 * Filename: citation-offense-code.dao.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
import { OkPacket, PoolConnection } from 'mysql';
import { getExecutor, executeWithExecutor } from '../../../services/mysql.connector';
import { CitationOffenseCode, UpdateCitationOffenseCodeRequest } from "./citation-offense-code.model";
import { buildUpdateCitationOffenseCodeQuery, citationOffenseCodeQueries } from "./citation-offense-code.queries";

// =============================
//              CREATE
// =============================
export const createCitationOffenseCode = async (citationOffenseCode: CitationOffenseCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationOffenseCodeQueries.createCitationOffenseCode, 
        [
            citationOffenseCode.offense_code,
            citationOffenseCode.offense_name,
            citationOffenseCode.charge,
            citationOffenseCode.appealable
        ]
    );
};

// =============================
//              READ
// =============================
/**
 * 
 * @returns 
 */
export const readCitationOffenseCodes = async (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<CitationOffenseCode[]>(executor, citationOffenseCodeQueries.getAllCitationOffenseCodes, []);
};

/**
 * 
 * @param offense_code_id 
 * @returns 
 */
export const readCitationOffenseCodeById = async (offense_code_id: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<CitationOffenseCode[]>(executor, citationOffenseCodeQueries.getCitationOffenseCodeById, [offense_code_id]);
};

// =============================
//              UPDATE
// =============================
export const updateCitationOffenseCode = async (updateRequest: UpdateCitationOffenseCodeRequest, connection?: PoolConnection) => {
    const updateQuery = buildUpdateCitationOffenseCodeQuery(updateRequest);
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, updateQuery.sql, updateQuery.values);
};

// =============================
//              DELETE
// =============================
export const deleteCitationOffenseCode = async (offenseCodeId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationOffenseCodeQueries.deleteCitationOffenseCode, [offenseCodeId]);
};