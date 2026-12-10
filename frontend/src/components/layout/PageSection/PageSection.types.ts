import { HTMLAttributes, ReactNode } from 'react';

export type PageSectionHeadingLevel = 'h2' | 'h3' | 'h4';

export interface PageSectionProps
    extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
    children: ReactNode;
    title?: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    headingLevel?: PageSectionHeadingLevel;
    divider?: boolean;
}