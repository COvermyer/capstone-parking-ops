
import { HTMLAttributes } from 'react';

export type DateRangePickerSize = 'sm' | 'md' | 'lg';

export interface DateRangeValue {
    startDate: string;
    endDate: string;
}

export interface DateRangePickerProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    value?: DateRangeValue;
    defaultValue?: DateRangeValue;

    onChange?: (value: DateRangeValue) => void;

    startLabel?: string;
    endLabel?: string;

    minDate?: string;
    maxDate?: string;

    size?: DateRangePickerSize;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    fullWidth?: boolean;
}
