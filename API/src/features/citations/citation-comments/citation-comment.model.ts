
/**
 * Author: Caleb Overmyer
 * Filename: citation-comment.model.ts
 * Created: 2026-11-29
 */

export interface CitationComment {
    comment_id: number;
    citation_id: number;
    is_public: boolean;
    message: string;
}

export interface CreateCitationCommentRequest {
    citation_id: number;
    is_public: boolean;
    message: string;
}

export interface UpdateCitationCommentRequest {
    comment_id: number;
    citation_id?: number;
    is_public?: boolean;
    message?: string;
}
