
import { InputHTMLAttributes } from 'react';

export type DatePickerSize = 'sm' | 'md' | 'lg';

export interface DatePickerProps
    extends Omit<
        InputHTMLAttributes<HTMLInputElement>,
        'type' | 'size' | 'value' | 'defaultValue' | 'onChange'
    > {
    value?: string;
    defaultValue?: string;

    onChange?: (value: string) => void;

    size?: DatePickerSize;
    minDate?: string;
    maxDate?: string;
    invalid?: boolean;
    fullWidth?: boolean;
}
