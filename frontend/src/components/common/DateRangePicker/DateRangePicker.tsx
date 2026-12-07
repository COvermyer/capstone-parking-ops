
import React, { useId, useState } from 'react';

import './DateRangePicker.css';
import {
    DateRangePickerProps,
    DateRangeValue,
} from './DateRangePicker.types';

const EMPTY_RANGE: DateRangeValue = {
    startDate: '',
    endDate: '',
};

const DateRangePicker: React.FC<DateRangePickerProps> = ({
    value,
    defaultValue = EMPTY_RANGE,
    onChange,
    startLabel = 'Start Date',
    endLabel = 'End Date',
    minDate,
    maxDate,
    size = 'md',
    disabled = false,
    required = false,
    invalid = false,
    fullWidth = false,
    className = '',
    ...rest
}) => {
    const generatedId = useId();

    const startInputId = `${generatedId}-start`;
    const endInputId = `${generatedId}-end`;

    const [internalValue, setInternalValue] =
        useState<DateRangeValue>(defaultValue);

    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : internalValue;

    const updateRange = (nextValue: DateRangeValue) => {
        if (!isControlled) {
            setInternalValue(nextValue);
        }

        onChange?.(nextValue);
    };

    const handleStartDateChange = (startDate: string) => {
        const nextValue: DateRangeValue = {
            startDate,
            endDate:
                currentValue.endDate &&
                startDate &&
                currentValue.endDate < startDate
                    ? ''
                    : currentValue.endDate,
        };

        updateRange(nextValue);
    };

    const handleEndDateChange = (endDate: string) => {
        if (
            endDate &&
            currentValue.startDate &&
            endDate < currentValue.startDate
        ) {
            return;
        }

        updateRange({
            startDate: currentValue.startDate,
            endDate,
        });
    };

    const classes = [
        'poms-date-range-picker',
        `poms-date-range-picker--${size}`,
        fullWidth ? 'poms-date-range-picker--full-width' : '',
        invalid ? 'poms-date-range-picker--invalid' : '',
        disabled ? 'poms-date-range-picker--disabled' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={classes} {...rest}>
            <div className="poms-date-range-picker__field">
                <label
                    htmlFor={startInputId}
                    className="poms-date-range-picker__label"
                >
                    {startLabel}
                    {required && (
                        <span className="poms-date-range-picker__required">
                            *
                        </span>
                    )}
                </label>

                <input
                    id={startInputId}
                    type="date"
                    className="poms-date-range-picker__input"
                    value={currentValue.startDate}
                    onChange={(event) =>
                        handleStartDateChange(event.target.value)
                    }
                    min={minDate}
                    max={currentValue.endDate || maxDate}
                    disabled={disabled}
                    required={required}
                    aria-invalid={invalid || undefined}
                />
            </div>

            <span
                className="poms-date-range-picker__separator"
                aria-hidden="true"
            >
                to
            </span>

            <div className="poms-date-range-picker__field">
                <label
                    htmlFor={endInputId}
                    className="poms-date-range-picker__label"
                >
                    {endLabel}
                    {required && (
                        <span className="poms-date-range-picker__required">
                            *
                        </span>
                    )}
                </label>

                <input
                    id={endInputId}
                    type="date"
                    className="poms-date-range-picker__input"
                    value={currentValue.endDate}
                    onChange={(event) =>
                        handleEndDateChange(event.target.value)
                    }
                    min={currentValue.startDate || minDate}
                    max={maxDate}
                    disabled={disabled}
                    required={required}
                    aria-invalid={invalid || undefined}
                />
            </div>
        </div>
    );
};

export default DateRangePicker;
