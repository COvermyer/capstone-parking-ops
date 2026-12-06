
import { HTMLAttributes } from 'react';

export type LoadingStateSize = 'sm' | 'md' | 'lg';

export type LoadingStateVariant = 'inline' | 'block' | 'overlay';

export interface LoadingStateProps
    extends HTMLAttributes<HTMLDivElement> {
    message?: string;
    size?: LoadingStateSize;
    variant?: LoadingStateVariant;
    fullHeight?: boolean;
}
