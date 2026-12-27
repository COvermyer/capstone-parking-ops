
/**
 * Author: Caleb Overmyer
 * Filename: citation-comment.service.ts
 * Created: 2026-11-29
 */

import { OkPacket, PoolConnection } from "mysql";

import * as citationCommentDAO from "./citation-comment.dao";

import {
    CitationComment,
    CreateCitationCommentRequest,
    UpdateCitationCommentRequest
} from "./citation-comment.model";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";


/**
 * Creates a citation comment.
 *
 * If a connection is supplied, the operation participates in the
 * existing transaction. Otherwise, the DAO manages the query directly.
 */
export const createCitationComment = async (
    request: CreateCitationCommentRequest,
    connection?: PoolConnection
): Promise<CitationComment> => {

    const result = await citationCommentDAO.createCitationComment(
        {
            comment_id: -1,
            ...request
        },
        connection
    );

    if (!result.insertId) {
        throw new AppError(
            "Failed to create citation comment",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return getCitationCommentById(result.insertId, connection);
};


/**
 * Retrieves all citation comments.
 */
export const getAllCitationComments = async (
    connection?: PoolConnection
): Promise<CitationComment[]> => {

    return citationCommentDAO.getAllCitationComments(connection);
};


/**
 * Retrieves a citation comment by its ID.
 */
export const getCitationCommentById = async (
    commentId: number,
    connection?: PoolConnection
): Promise<CitationComment> => {

    const comments = await citationCommentDAO.getCitationCommentsById(
        commentId,
        connection
    );

    if (comments.length === 0) {
        throw new AppError(
            `Citation comment with ID ${commentId} not found`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return comments[0];
};


/**
 * Retrieves all comments associated with a citation.
 */
export const getCitationCommentsByCitationId = async (
    citationId: number,
    connection?: PoolConnection
): Promise<CitationComment[]> => {

    return citationCommentDAO.getCitationCommentByCitationId(
        citationId,
        connection
    );
};


/**
 * Updates an existing citation comment.
 */
export const updateCitationComment = async (
    request: UpdateCitationCommentRequest
): Promise<CitationComment> => {

    // Verify the comment exists.
    await getCitationCommentById(request.comment_id);

    // Ensure at least one field is being updated.
    const hasUpdates =
        request.citation_id !== undefined ||
        request.is_public !== undefined ||
        request.message !== undefined;

    if (!hasUpdates) {
        throw new AppError(
            "No comment fields were provided for update",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    await citationCommentDAO.updateCitationComment(request);

    return getCitationCommentById(request.comment_id);
};


/**
 * Deletes an existing citation comment.
 */
export const deleteCitationComment = async (
    commentId: number
): Promise<void> => {

    // Verify the comment exists.
    await getCitationCommentById(commentId);

    const result: OkPacket =
        await citationCommentDAO.deleteCitationComment(commentId);

    if (result.affectedRows === 0) {
        throw new AppError(
            `Failed to delete citation comment with ID ${commentId}`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};
