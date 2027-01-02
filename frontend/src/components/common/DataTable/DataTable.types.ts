
import { ReactNode } from 'react';

export type DataTableSortDirection = 'asc' | 'desc';

export interface DataTableSort {
    key: string;
    direction: DataTableSortDirection;
}

export interface DataTableColumn<T> {
    key: keyof T | string;
    header: string;
    width?: string;
    align?: 'left' | 'center' | 'right';
    sortable?: boolean;
    render?: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
    columns: DataTableColumn<T>[];
    data: T[];

    rowKey: keyof T | ((row: T) => string | number);

    loading?: boolean;
    error?: boolean;
    errorMessage?: string;
    emptyMessage?: string;
    onRetry?: () => void;

    sort?: DataTableSort;
    onSortChange?: (sort: DataTableSort) => void;

    onRowClick?: (row: T) => void;

    className?: string;

    rowClassName?: (row: T) => string;
    isRowSelected?: (row: T) => boolean;
}
