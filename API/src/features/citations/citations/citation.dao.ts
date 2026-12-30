
/**
 * Author: Caleb Overmyer
 * Filename: citation.dao.ts
 * Created: 2026-11-28
 */


import { OkPacket, PoolConnection } from "mysql";

import {
    Citation,
    CitationDetailRow,
    CitationSearchRow,
    CreateCitationRequest,
    UpdateCitationRequest,
    CitationSearchFilters
} from "./citation.model";

import {
    executeWithExecutor,
    getExecutor
} from "../../../services/mysql.connector";

import {
    buildUpdateCitationQuery,
    buildCitationSearchQuery,
    CitationLookupIds,
    citationQueries
} from "./citation.queries";

// =============================
//              CREATE
// =============================

export const createCitation = async (
    citation: CreateCitationRequest,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        citationQueries.createCitation,
        [
            citation.barcode,
            citation.citation_status_code,
            citation.vehicle_id,
            citation.user_id ?? null,
            citation.appeal_id ?? null,
            citation.appeal_status_code ?? null,
            citation.location_id
        ]
    );
};

// =============================
//              READ
// =============================


export const getAllCitations = (
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<CitationDetailRow[]>(
        executor,
        citationQueries.getAllCitations,
        []
    );
};

export const getCitationById = (
    citationId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<CitationDetailRow[]>(
        executor,
        citationQueries.getCitationById,
        [citationId]
    );
};

export const getCitationsByUserId = (
    userId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<CitationDetailRow[]>(
        executor,
        citationQueries.getCitationsByUserId,
        [userId]
    );
};

export const getCitationsByVehicleId = (
    vehicleId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<CitationDetailRow[]>(
        executor,
        citationQueries.getCitationsByVehicleId,
        [vehicleId]
    );
};


// =============================
//          SEARCH / PAGINATION
// =============================

interface CitationCountRow {
    totalRecords: number;
}

export const searchCitations = async (
    filters: CitationSearchFilters,
    lookupIds: CitationLookupIds,
    page: number,
    pageSize: number,
    connection?: PoolConnection
): Promise<{
    citations: CitationSearchRow[];
    totalRecords: number;
}> => {
    const executor = getExecutor(connection);

    const searchQuery = buildCitationSearchQuery(filters, lookupIds);

    const offset = (page - 1) * pageSize;

    const searchSql = citationQueries.searchCitations.replace(
        "{{WHERE}}",
        searchQuery.whereClause
    );

    const countSql = citationQueries.countSearchCitations.replace(
        "{{WHERE}}",
        searchQuery.whereClause
    );

    const citations = await executeWithExecutor<CitationSearchRow[]>(
        executor,
        searchSql,
        [...searchQuery.values, pageSize, offset]
    );

    const countResult = await executeWithExecutor<CitationCountRow[]>(
        executor,
        countSql,
        searchQuery.values
    );

    return {
        citations,
        totalRecords: Number(countResult[0]?.totalRecords ?? 0)
    };
};

// =============================
//              UPDATE
// =============================

export const updateCitation = async (
    updateCitationRequest: UpdateCitationRequest,
    connection?: PoolConnection
) => {
    const updateQuery = buildUpdateCitationQuery(updateCitationRequest);
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        updateQuery.sql,
        updateQuery.values
    );
};

// =============================
//              DELETE
// =============================

export const deleteCitation = async (
    citationId: number,
    connection?: PoolConnection
) => {
    const executor = getExecutor(connection);

    return executeWithExecutor<OkPacket>(
        executor,
        citationQueries.deleteCitation,
        [citationId]
    );
};
