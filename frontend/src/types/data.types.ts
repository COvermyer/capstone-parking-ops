
/**
 * Generic API response.
 */
export interface ApiResponse<T> {
    data: T;
    message?: string;
}

/**
 * Generic paginated API response.
 */
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
    };
}

/**
 * Generic sorting configuration.
 */
export type SortDirection = 'asc' | 'desc';

export interface SortConfig<T = string> {
    field: T;
    direction: SortDirection;
}

/**
 * Generic filter configuration.
 */
export interface FilterOption {
    label: string;
    value: string;
}

/**
 * Generic table column definition.
 */
export interface DataTableColumn<T> {
    key: keyof T | string;
    header: string;
    sortable?: boolean;
    width?: string;
    align?: 'left' | 'center' | 'right';
    render?: (row: T) => React.ReactNode;
}
