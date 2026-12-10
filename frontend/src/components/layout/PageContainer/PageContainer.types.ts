import { HTMLAttributes, ReactNode } from 'react';

export type PageContainerMaxWidth =
    | 'narrow'
    | 'default'
    | 'wide'
    | 'full';

export type PageContainerSpacing =
    | 'compact'
    | 'comfortable'
    | 'spacious';

export interface PageContainerProps
    extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    maxWidth?: PageContainerMaxWidth;
    spacing?: PageContainerSpacing;
}