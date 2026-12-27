
export interface User {
    user_id: number;
    company_id: string;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_number?: string;
    created?: string;
    roles: string[];
}

export interface GetUserResponse {
    success: boolean;
    user: User;
}

export interface UserPagination {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface UserSearchFilters {
    search?: string;
    username?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    company_id?: string;
    role?: string;
}

export interface SearchUsersRequest {
    page: number;
    pageSize: number;
    filters?: UserSearchFilters;
}

export interface SearchUsersResponse {
    success: boolean;
    users: User[];
    pagination: UserPagination;
}
