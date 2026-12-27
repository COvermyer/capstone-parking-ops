import api from './api';
import {
    GetMyCitationsResponse,
    CitationResponse
} from '../models/citation.model';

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

const citationService = {
    getMyCitations,
    getCitationsByUserId
};

export default citationService;