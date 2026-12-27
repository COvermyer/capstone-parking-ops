
/**
 * Retrieves citations associated with the authenticated user.
 */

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

const citationService = {
    getMyCitations
};

export default citationService;
