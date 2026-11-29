/**
 * Author: Caleb Overmyer
 * Filename: citation-comment.dao.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";
import { executeWithExecutor, getExecutor } from "../../../services/mysql.connector";
import { buildUpdateCitationCommentQuery, citationCommentQueries } from "./citation-comment.queries";
import { CitationComment, UpdateCitationCommentRequest } from "./citation-comment.model";
// import { citationOffenseCodeQueries } from "../citation-offense-codes/citation-offense-code.queries";

// =============================
//              CREATE
// =============================
export const createCitationComment = (citationComment: CitationComment, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationCommentQueries.createCitationComment,
        [
            citationComment.citation_id,
            citationComment.is_public,
            citationComment.message
        ]
    );
};

// =============================
//              READ
// =============================
export const getAllCitationComments = (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<CitationComment[]>(executor, citationCommentQueries.getAllCitationComments, []);
};

export const getCitationCommentsById = (commentId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<CitationComment[]>(executor, citationCommentQueries.getCitationCommentsById, [commentId]);
};

export const getCitationCommentByCitationId = (citationId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<CitationComment[]>(executor, citationCommentQueries.getCitationCommentByCitationId, [citationId]);
};

// =============================
//              UPDATE
// =============================
export const updateCitationComment = (citationComment: UpdateCitationCommentRequest, connection?: PoolConnection) => {
    const updateQuery = buildUpdateCitationCommentQuery(citationComment);
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, updateQuery.sql, updateQuery.values);
};

// =============================
//              DELETE
// =============================
export const deleteCitationComment = (commentId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, citationCommentQueries.deleteCitationComment, [commentId]);
};
