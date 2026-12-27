
/**
 * Represents a citation comment returned by the API.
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
