
import { ReactNode } from 'react';

/**
 * Standard component sizes.
 */
export type ComponentSize = 'sm' | 'md' | 'lg';

/**
 * Standard visual variants.
 */
export type ComponentVariant =
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'danger'
    | 'success'
    | 'warning'
    | 'info'
    | 'neutral';

/**
 * Standard component alignment.
 */
export type Alignment =
    | 'left'
    | 'center'
    | 'right';

/**
 * Standard layout direction.
 */
export type Orientation =
    | 'horizontal'
    | 'vertical';

/**
 * Standard component spacing.
 */
export type Spacing =
    | 'none'
    | 'xs'
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl';

/**
 * Standard label and description configuration.
 */
export interface LabelProps {
    label?: ReactNode;
    description?: ReactNode;
    required?: boolean;
    error?: string;
}

/**
 * Standard loading configuration.
 */
export interface LoadingProps {
    loading?: boolean;
    loadingText?: string;
}

/**
 * Standard empty-state configuration.
 */
export interface EmptyStateProps {
    title?: string;
    description?: string;
    action?: ReactNode;
}

/**
 * Standard pagination configuration.
 */
export interface PaginationProps {
    page: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
}
