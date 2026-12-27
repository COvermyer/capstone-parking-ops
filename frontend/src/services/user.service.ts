
import api from './api';

import { CreateUserRequest } from '../models/create-user-request.model';
import { CreateUserResponse } from '../models/create-user-response.model';
import { GetUserResponse, User } from '../models/user.model';

const register = async (
    request: CreateUserRequest
): Promise<CreateUserResponse> => {
    const response = await api.post<CreateUserResponse>(
        '/api/users',
        request
    );

    return response.data;
};

const getCurrentUser = async (): Promise<User> => {
    const response = await api.get<GetUserResponse>('/api/users/me');

    return response.data.user;
};

const getUserById = async (userId: number): Promise<User> => {
    const response = await api.get<GetUserResponse>(
        `/api/users/${userId}`
    );

    return response.data.user;
};

const userService = {
    register,
    getCurrentUser,
    getUserById,
};

export default userService;
