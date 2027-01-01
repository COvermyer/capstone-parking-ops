
/**
 * Represents a citation returned by the API.
 */

import { CitationOffenseCode } from './citation-offense-code.model';
import {
    CitationComment,
    CreateCitationCommentRequest
} from './citation-comment.model';

export interface Citation {
    citation_id: number;
    barcode: string;
    citation_status_code: number;
    vehicle_id: number;
    user_id?: number;
    appeal_id?: number;
    appeal_status_code?: number;
    location_id: number;
    created?: string;
}

export interface CitationResponse extends Citation {
    offenses: CitationOffenseCode[];
    total_charge: number;
    appeal_status: string;
    citation_status: string;
    comments: CitationComment[];
}

export type CreateCitationRequest =
    Omit<Citation, 'citation_id' | 'created' | 'barcode'> & {
        offense_code_ids: number[];
        comments?: Omit<CreateCitationCommentRequest, 'citation_id'>[];
    };

export interface UpdateCitationRequest {
    citation_id: number;
    barcode?: string;
    citation_status_code?: number;
    vehicle_id?: number;
    user_id?: number;
    appeal_id?: number;
    appeal_status_code?: number;
    location_id?: number;
}

export interface GetMyCitationsResponse {
    success: boolean;
    citations: CitationResponse[];
}

export interface UpdateCitationRequest {
    barcode?: string;
    citation_status_code?: number;
    vehicle_id?: number;
    user_id?: number;
    appeal_id?: number;
    appeal_status_code?: number;
    location_id?: number;
}
