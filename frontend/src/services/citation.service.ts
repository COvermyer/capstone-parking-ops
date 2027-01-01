
import api from './api';

import {
    GetMyCitationsResponse,
    CitationResponse,
    CreateCitationRequest,
    UpdateCitationRequest
} from '../models/citation.model';

import {
    CreateCitationCommentRequest
} from '../models/citation-comment.model';


export interface CitationSearchRequest {
    page?: number;
    pageSize?: number;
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


export interface CitationPagination {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}


export interface SearchCitationsResponse {
    success: boolean;
    citations: CitationResponse[];
    pagination: CitationPagination;
}


export interface GetCitationResponse {
    success: boolean;
    citation: CitationResponse;
}


// =============================
//              CREATE
// =============================


const createCitation = async (
    request: CreateCitationRequest
): Promise<CitationResponse> => {

    const response = await api.post<GetCitationResponse>(
        '/api/citations',
        request
    );

    return response.data.citation;
};



// =============================
//              READ
// =============================

const getMyCitations = async (): Promise<CitationResponse[]> => {

    const response = await api.get<GetMyCitationsResponse>(
        '/api/citations/me'
    );

    return response.data.citations;
};


const getCitationsByUserId = async (
    userId: number
): Promise<CitationResponse[]> => {

    const response = await api.get<GetMyCitationsResponse>(
        `/api/citations/user/${userId}`
    );

    return response.data.citations;
};


const searchCitations = async (
    request: CitationSearchRequest
): Promise<SearchCitationsResponse> => {

    const response = await api.get<SearchCitationsResponse>(
        '/api/citations',
        {
            params: request
        }
    );

    return response.data;
};


const getCitationById = async (
    citationId: number
): Promise<CitationResponse> => {

    const response = await api.get<GetCitationResponse>(
        `/api/citations/${citationId}`
    );

    return response.data.citation;
};


// =============================
//             CREATE
// =============================

const createCitationComment = async (
    request: CreateCitationCommentRequest
): Promise<void> => {

    await api.post(
        '/api/citations/comment',
        request
    );
};


/**
 * Adds an offense type to an existing citation.
 *
 * offenseCodeId identifies the offense in the citation offense
 * lookup table.
 */
const addCitationOffense = async (
    citationId: number,
    offenseCodeId: number
): Promise<CitationResponse> => {

    const response = await api.post<GetCitationResponse>(
        `/api/citations/${citationId}/offenses`,
        {
            offense_code_id: offenseCodeId
        }
    );

    return response.data.citation;
};


// =============================
//             UPDATE
// =============================

const updateCitation = async (
    citationId: number,
    request: UpdateCitationRequest
): Promise<CitationResponse> => {

    const response = await api.patch<GetCitationResponse>(
        `/api/citations/${citationId}`,
        request
    );

    return response.data.citation;
};


// =============================
//             DELETE
// =============================

/**
 * Removes a specific offense association from a citation.
 *
 * offenseId identifies the citation_offenses join-table row,
 * not the offense type in the lookup table.
 */
const removeCitationOffense = async (
    citationId: number,
    offenseId: number
): Promise<CitationResponse> => {

    const response = await api.delete<GetCitationResponse>(
        `/api/citations/${citationId}/offenses/${offenseId}`
    );

    return response.data.citation;
};


// =============================
//             EXPORT
// =============================

const citationService = {
    getMyCitations,
    getCitationsByUserId,
    searchCitations,
    getCitationById,
    createCitation,
    createCitationComment,
    addCitationOffense,
    updateCitation,
    removeCitationOffense
};

export default citationService;
