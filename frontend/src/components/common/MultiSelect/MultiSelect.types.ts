
import { HTMLAttributes } from 'react';
import { SelectOption, SelectSize } from '../Select/Select.types';

export interface MultiSelectProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    options: SelectOption[];

    value?: string[];
    defaultValue?: string[];

    onChange?: (value: string[]) => void;

    placeholder?: string;
    searchPlaceholder?: string;
    noOptionsMessage?: string;

    size?: SelectSize;

    disabled?: boolean;
    invalid?: boolean;
    fullWidth?: boolean;
    searchable?: boolean;
    clearable?: boolean;

    maxSelections?: number;
    name?: string;
}
