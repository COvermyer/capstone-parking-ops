/**
 * Author: Caleb Overmyer
 * Filename: citation-comment.queries.ts
 * Created: 2026-11-29
 */

import { UpdateQuery } from "../../../types/update-query.model";
import { UpdateCitationCommentRequest } from "./citation-comment.model";

export const citationCommentQueries = {
    // Create
    createCitationComment: `INSERT INTO citation_comments (citation_id, is_public, message) VALUES (?, ?, ?);`,

    // Read
    getAllCitationComments: `SELECT * FROM citation_comments;`,
    getCitationCommentsById: `SELECT * FROM citation_comments WHERE comment_id = ?;`,
    getCitationCommentByCitationId: `SELECT * FROM citation_comments WHERE citation_id = ?;`,

    // Update - QB

    // Delete
    deleteCitationComment: `DELETE FROM citation_comments WHERE comment_id = ?;`,
};

export const buildUpdateCitationCommentQuery = (
    request: UpdateCitationCommentRequest
): UpdateQuery => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    // citation id
    if (request.citation_id !== undefined) {
        setClauses.push('citation_id = ?');
        values.push(request.citation_id);
    }

    // is public
    if (request.is_public !== undefined) {
        setClauses.push('is_public = ?');
        values.push(request.is_public);
    }

    // message
    if (request.message !== undefined) {
        setClauses.push('message = ?');
        values.push(request.message);
    }

    // comment id
    values.push(request.comment_id);

    return ({
        sql: `
            UPDATE citation_comments
            SET ${setClauses.join(", ")}
            WHERE comment_id = ?;
        `,
        values
    });
};