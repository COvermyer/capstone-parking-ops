
import { HTMLAttributes } from 'react';

export interface CheckboxGroupOption {
    label: string;
    value: string;
    description?: string;
    disabled?: boolean;
}

export type CheckboxGroupOrientation = 'vertical' | 'horizontal';

export interface CheckboxGroupProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    options: CheckboxGroupOption[];

    value?: string[];
    defaultValue?: string[];

    onChange?: (value: string[]) => void;

    label?: string;
    description?: string;
    error?: string;

    orientation?: CheckboxGroupOrientation;
    size?: 'sm' | 'md' | 'lg';

    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;

    showSelectAll?: boolean;
    selectAllLabel?: string;
}
