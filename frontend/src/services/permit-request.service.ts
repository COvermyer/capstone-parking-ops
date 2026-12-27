
import api from './api';

import { PermitRequest } from '../models/permit-request.model';

interface PermitRequestsApiResponse {
    success: boolean;
    permitRequests: PermitRequest[];
}

const getMyPermitRequests = async (): Promise<PermitRequest[]> => {
    const response = await api.get<PermitRequestsApiResponse>(
        '/api/permit-requests/me'
    );

    return response.data.permitRequests;
};

const getPermitRequestsByUserId = async (
    userId: number
): Promise<PermitRequest[]> => {
    const response = await api.get<PermitRequestsApiResponse>(
        `/api/permit-requests/user/${userId}`
    );

    return response.data.permitRequests;
};

const permitRequestService = {
    getMyPermitRequests,
    getPermitRequestsByUserId
};

export default permitRequestService;
