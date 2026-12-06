
import { HTMLAttributes } from 'react';

export interface PaginationProps
    extends HTMLAttributes<HTMLDivElement> {
    page: number;
    pageSize: number;
    totalItems: number;

    onPageChange: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;

    pageSizeOptions?: number[];
    showPageSize?: boolean;
    siblingCount?: number;
}
