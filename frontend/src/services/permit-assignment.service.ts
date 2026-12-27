
import api from './api';

import { PermitAssignment } from '../models/permit-assignment.model';

interface PermitAssignmentsApiResponse {
    success: boolean;
    permitAssignments: PermitAssignment[];
}

const getMyPermitAssignments = async (): Promise<PermitAssignment[]> => {
    const response = await api.get<PermitAssignmentsApiResponse>(
        '/api/permit-assignments/me'
    );

    return response.data.permitAssignments;
};

const getPermitAssignmentsByUserId = async (
    userId: number
): Promise<PermitAssignment[]> => {
    const response = await api.get<PermitAssignmentsApiResponse>(
        `/api/permit-assignments/user/${userId}`
    );

    return response.data.permitAssignments;
};

const permitAssignmentService = {
    getMyPermitAssignments,
    getPermitAssignmentsByUserId
};

export default permitAssignmentService;
