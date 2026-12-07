
import { HTMLAttributes, ReactNode } from 'react';

export interface FilterBarProps
    extends HTMLAttributes<HTMLDivElement> {
    search?: ReactNode;
    children?: ReactNode;
    actions?: ReactNode;

    activeFilterCount?: number;
    onClearFilters?: () => void;
    clearFiltersLabel?: string;

    compact?: boolean;
}
