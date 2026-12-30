
import api from './api';
import {
    GetMyCitationsResponse,
    CitationResponse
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

const createCitationComment = async (
    request: CreateCitationCommentRequest
): Promise<void> => {
    await api.post(
        '/api/citations/comment',
        request
    );
};

const citationService = {
    getMyCitations,
    getCitationsByUserId,
    searchCitations,
    getCitationById,
    createCitationComment
};

export default citationService;
