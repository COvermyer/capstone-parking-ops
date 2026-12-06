
import { HTMLAttributes, ReactNode } from 'react';

export interface ContentCardProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
    title?: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    headerAction?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
    padding?: 'none' | 'sm' | 'md' | 'lg';
}
