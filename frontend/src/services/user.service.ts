import api from './api';

import { CreateUserRequest } from '../models/create-user-request.model';
import { CreateUserResponse } from '../models/create-user-response.model';
import { User } from '../models/user.model';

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
    const response = await api.get<User>('/api/users/me');
    return response.data;
};

const getUserById = async (userId: number): Promise<User> => {
    const response = await api.get<User>(`/api/users/${userId}`);
    return response.data;
};

const userService = {
    register,
    getCurrentUser,
    getUserById,
};

export default userService;
