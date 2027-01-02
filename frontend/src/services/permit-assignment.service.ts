
import api from './api';

import {
    PermitAssignment,
    GetMyPermitAssignmentsResponse,
    GetPermitAssignmentsByUserIdResponse,
    GetPermitAssignmentResponse,
    IssuePermitAssignmentRequest,
    IssuePermitAssignmentResponse,
    UpdatePermitAssignmentRequest,
    UpdatePermitAssignmentResponse,
    PermitAssignmentSearchRequest,
    SearchPermitAssignmentsResponse
} from '../models/permit-assignment.model';


// =============================
//              CREATE
// =============================

const issuePermitAssignment = async (
    request: IssuePermitAssignmentRequest
): Promise<PermitAssignment> => {
    const response = await api.post<IssuePermitAssignmentResponse>(
        '/api/permit-assignments',
        request
    );

    return response.data.permitAssignment;
};


// =============================
//              READ
// =============================

const getMyPermitAssignments = async (): Promise<PermitAssignment[]> => {
    const response = await api.get<GetMyPermitAssignmentsResponse>(
        '/api/permit-assignments/me'
    );

    return response.data.permitAssignments;
};

const getPermitAssignmentsByUserId = async (
    userId: number
): Promise<PermitAssignment[]> => {
    const response = await api.get<GetPermitAssignmentsByUserIdResponse>(
        `/api/permit-assignments/user/${userId}`
    );

    return response.data.permitAssignments;
};

const getPermitAssignmentById = async (
    permitId: number
): Promise<PermitAssignment> => {
    const response = await api.get<GetPermitAssignmentResponse>(
        `/api/permit-assignments/${permitId}`
    );

    return response.data.permitAssignment;
};

const searchPermitAssignments = async (
    request: PermitAssignmentSearchRequest
): Promise<SearchPermitAssignmentsResponse> => {
    const response = await api.get<SearchPermitAssignmentsResponse>(
        '/api/permit-assignments',
        {
            params: request
        }
    );

    return response.data;
};


// =============================
//              UPDATE
// =============================

const updatePermitAssignment = async (
    permitId: number,
    request: UpdatePermitAssignmentRequest
): Promise<PermitAssignment> => {
    const response = await api.patch<UpdatePermitAssignmentResponse>(
        `/api/permit-assignments/${permitId}`,
        request
    );

    return response.data.permitAssignment;
};


// =============================
//              EXPORT
// =============================

const permitAssignmentService = {
    issuePermitAssignment,
    getMyPermitAssignments,
    getPermitAssignmentsByUserId,
    getPermitAssignmentById,
    searchPermitAssignments,
    updatePermitAssignment
};

export default permitAssignmentService;
