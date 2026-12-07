
import React, { forwardRef, useState } from 'react';

import './DatePicker.css';
import { DatePickerProps } from './DatePicker.types';

const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
    (
        {
            value,
            defaultValue = '',
            onChange,
            size = 'md',
            minDate,
            maxDate,
            invalid = false,
            fullWidth = false,
            className = '',
            disabled = false,
            ...rest
        },
        forwardedRef,
    ) => {
        const [internalValue, setInternalValue] = useState(defaultValue);

        const isControlled = value !== undefined;
        const currentValue = isControlled ? value : internalValue;

        const classes = [
            'poms-date-picker',
            `poms-date-picker--${size}`,
            fullWidth ? 'poms-date-picker--full-width' : '',
            invalid ? 'poms-date-picker--invalid' : '',
            disabled ? 'poms-date-picker--disabled' : '',
            className,
        ]
            .filter(Boolean)
            .join(' ');

        const handleChange = (
            event: React.ChangeEvent<HTMLInputElement>,
        ) => {
            const nextValue = event.target.value;

            if (!isControlled) {
                setInternalValue(nextValue);
            }

            onChange?.(nextValue);
        };

        return (
            <input
                {...rest}
                ref={forwardedRef}
                type="date"
                className={classes}
                value={currentValue}
                onChange={handleChange}
                min={minDate}
                max={maxDate}
                disabled={disabled}
                aria-invalid={invalid || undefined}
            />
        );
    },
);

DatePicker.displayName = 'DatePicker';

export default DatePicker;
