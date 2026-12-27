
/**
 * Author: Caleb Overmyer
 * Filename: user.model.ts
 * Created: 07/10/2026
 */

/**
 * Base User entity.
 */
export interface User {
    user_id: number;
    company_id: string | null;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    created?: string;
    roles: string[];
}

/**
 * API response containing the user's profile, username, and assigned roles.
 */
export type UserResponse = Omit<User, "roles"> & {
    username: string;
    roles: string[];
};

/**
 * Request to create a user and their credentials.
 */
export interface CreateUserRequest {
    company_id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;

    username: string;
    password: string;
}

/**
 * Request to update a user's profile.
 */
export interface UpdateUserRequest {
    user_id: number;
    company_id?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    phone_number?: string;
}


// PAGINATION models
/**
 * Filters supported by the User search endpoint.
 */
export interface UserSearchFilters {
    search?: string;
    first_name?: string;
    last_name?: string;
    username?: string;
    email?: string;
    company_id?: string;
    role?: string;
}

/**
 * Pagination parameters for User search.
 */
export interface UserPaginationRequest extends UserSearchFilters {
    page: number;
    pageSize: number;
}

/**
 * Pagination metadata returned by the API.
 */
export interface PaginationMetadata {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

/**
 * Paginated User search response.
 */
export interface PaginatedUserResponse {
    users: UserResponse[];
    pagination: PaginationMetadata;
}