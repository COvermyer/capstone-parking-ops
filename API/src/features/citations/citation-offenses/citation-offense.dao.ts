
/**
 * Author: Caleb Overmyer
 * Filename: citation-offense.dao.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import { citationOffenseQueries } from "./citation-offense.queries";
import {
    CitationOffense,
    CreateCitationOffenseRequest
} from "./citation-offense.model";

// =============================
//              CREATE
// =============================
export const createCitationOffense = (
    citationOffense: CreateCitationOffenseRequest,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        citationOffenseQueries.createCitationOffense,
        [
            citationOffense.citation_id,
            citationOffense.offense_code_id
        ]
    );
};

// =============================
//              READ
// =============================
export const getAllCitationOffenses = (
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<CitationOffense[]>(
        executor,
        citationOffenseQueries.getAllCitationOffenses,
        []
    );
};

export const getCitationOffenseById = (
    offenseId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<CitationOffense[]>(
        executor,
        citationOffenseQueries.getCitationOffenseById,
        [offenseId]
    );
};

export const getCitationOffensesByCitationId = (
    citationId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<CitationOffense[]>(
        executor,
        citationOffenseQueries.getCitationOffensesByCitationId,
        [citationId]
    );
};

// =============================
//              UPDATE
// =============================
export const updateCitationOffense = (
    citationOffense: CitationOffense,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        citationOffenseQueries.updateCitationOffense,
        [
            citationOffense.citation_id,
            citationOffense.offense_code_id,
            citationOffense.offense_id
        ]
    );
};

// =============================
//              DELETE
// =============================
export const deleteCitationOffense = (
    offenseId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        citationOffenseQueries.deleteCitationOffense,
        [offenseId]
    );
};
