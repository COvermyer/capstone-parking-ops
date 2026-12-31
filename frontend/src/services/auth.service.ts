
import api from './api';

import { LoginRequest } from '../models/login-request.model';
import { LoginResponse } from '../models/login-response.model';

const login = async (
    credentials: LoginRequest
): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>(
        '/auth/login',
        credentials
    );

    localStorage.setItem('token', response.data.token);

    return response.data;
};

const logout = (): void => {
    localStorage.removeItem('token');
    // localStorage
};

const getToken = (): string | null => {
    return localStorage.getItem('token');
};

const authService = {
    login,
    logout,
    getToken,
};

export default authService;
