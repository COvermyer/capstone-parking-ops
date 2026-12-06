
import { HTMLAttributes, ReactNode } from 'react';

export interface EmptyStateProps
    extends HTMLAttributes<HTMLDivElement> {
    title?: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
    compact?: boolean;
}
