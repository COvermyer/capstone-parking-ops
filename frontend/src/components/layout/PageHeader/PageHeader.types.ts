import { HTMLAttributes, ReactNode } from 'react';

export interface PageHeaderProps
    extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
    title: ReactNode;
    description?: ReactNode;
    eyebrow?: ReactNode;
    breadcrumbs?: ReactNode;
    actions?: ReactNode;
}