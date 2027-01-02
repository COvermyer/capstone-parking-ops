
import { InputHTMLAttributes } from 'react';

export type SearchInputSize = 'sm' | 'md' | 'lg';

export interface SearchInputProps
    extends Omit<
        InputHTMLAttributes<HTMLInputElement>,
        'type' | 'size' | 'onChange'
    > {
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    onSearch?: (value: string) => void;

    size?: SearchInputSize;
    debounceMs?: number;

    label?: string;
    placeholder?: string;
    ariaLabel?: string;
    showClearButton?: boolean;
    fullWidth?: boolean;
}
