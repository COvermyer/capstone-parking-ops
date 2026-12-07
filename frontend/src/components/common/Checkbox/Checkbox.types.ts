
import { InputHTMLAttributes } from 'react';

export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps
    extends Omit<
        InputHTMLAttributes<HTMLInputElement>,
        'type' | 'size'
    > {
    label?: string;
    description?: string;
    size?: CheckboxSize;
    invalid?: boolean;
    indeterminate?: boolean;
}
