/**
 * Author: Caleb Overmyer
 * Filename: citation.model.ts
 * Created: 2026-11-28
 */

import { CitationOffenseCode } from "../citation-offense-codes/citation-offense-code.model";
import {
    CitationComment,
    CreateCitationCommentRequest
} from "../citation-comments/citation-comment.model";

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
    user: {
        first_name: string;
        last_name: string;
    };

    vehicle: {
        make: string;
        state: string;
        plate_number: string;
    };

    offenses: (CitationOffenseCode & {
        offense_id: number;
    })[];
    total_charge: number;
    appeal_status: string;
    citation_status: string;
    comments: CitationComment[];
}


export type CreateCitationRequest =
    Omit<Citation, "citation_id" | "created"> & {
        offense_code_ids: number[];
        comments?: Omit<CreateCitationCommentRequest, "citation_id">[];
    };

/**
 * Defines the contract for updating a citation.
 */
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


export interface CitationSearchFilters {
    search?: string;
    barcode?: string;
    citation_id?: number;
    offense_code_id?: number;
    citation_status?: string;
    citation_status_code?: number;
    vehicle_id?: number;
    user_id?: number;
    appeal_id?: number;
    appeal_status_code?: number;
    location_id?: number;
}

export interface CitationPaginationRequest extends CitationSearchFilters {
    page?: number;
    pageSize?: number;
}

export interface CitationPaginationMetadata {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface PaginatedCitationResponse {
    citations: CitationResponse[];
    pagination: CitationPaginationMetadata;
}


export interface CitationTableRecord {
    citation_id: number;
    barcode: string;

    user: {
        first_name: string;
        last_name: string;
    };

    vehicle: {
        make: string;
        state: string;
        plate_number: string;
    };

    citation_status: string;
    total_charge: number;

    offenses: {
        offense_code_id: number;
        offense_code: string;
        offense_name: string;
        charge: number;
    }[];
}

/**
 * Flat database result used to build CitationTableRecord.
 */
export interface CitationSearchRow extends Citation {
    first_name: string | null;
    last_name: string | null;
    make: string;
    state: string;
    plate_number: string;
}

export interface PaginatedCitationTableResponse {
    citations: CitationTableRecord[];
    pagination: CitationPaginationMetadata;
}


/**
 * Joined database result containing citation, user, and vehicle data.
 */
export interface CitationDetailRow extends Citation {
    first_name: string | null;
    last_name: string | null;
    make: string | null;
    state: string | null;
    plate_number: string;
}
