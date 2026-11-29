/**
 * Author: Caleb Overmyer
 * Filename: citation-status-code.dao.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
import { OkPacket, PoolConnection } from 'mysql';
import { getExecutor, executeWithExecutor } from '../../../services/mysql.connector';
import { CitationStatusCode } from './citation-status-code.model';
import { citationStatusCodeQueries } from './citation-status-code.queries';

// =============================
//              CREATE
// =============================
export const createCitationStatusCode = async (statusCode: CitationStatusCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationStatusCodeQueries.createCitationStatusCode, 
        [
            statusCode.status_message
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
export const readCitationStatusCodes = async (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<CitationStatusCode[]>(executor, citationStatusCodeQueries.getCitationStatusCodes, []);
};

/**
 * 
 * @param status_code 
 * @returns 
 */
export const readCitationStatusCodesById = async (status_code: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<CitationStatusCode[]>(executor, citationStatusCodeQueries.getCitationStatusCodeById, [status_code]);
}

// =============================
//              UPDATE
// =============================
export const updateCitationStatusCode = async (statusCode: CitationStatusCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationStatusCodeQueries.updateCitationStatusCode,
        [
            statusCode.status_message,
            statusCode.status_code
        ]
    );
};

// =============================
//              DELETE
// =============================
export const deleteCitationStatusCode = async (statusCode: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationStatusCodeQueries.deleteCitationStatusCode, [statusCode]);
};