
import React, { useState } from 'react';

import './CheckboxGroup.css';

import Checkbox from '../Checkbox';

import { CheckboxGroupProps } from './CheckboxGroup.types';

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
    options,
    value,
    defaultValue = [],
    onChange,
    label,
    description,
    error,
    orientation = 'vertical',
    size = 'md',
    disabled = false,
    required = false,
    invalid = false,
    showSelectAll = false,
    selectAllLabel = 'Select all',
    className = '',
    ...rest
}) => {
    const [internalValue, setInternalValue] = useState<string[]>(defaultValue);

    const isControlled = value !== undefined;
    const selectedValues = isControlled ? value : internalValue;

    const enabledOptions = options.filter(
        (option) => !option.disabled && !disabled,
    );

    const allSelected =
        enabledOptions.length > 0 &&
        enabledOptions.every((option) =>
            selectedValues.includes(option.value),
        );

    const someSelected = enabledOptions.some((option) =>
        selectedValues.includes(option.value),
    );

    const updateValue = (nextValue: string[]) => {
        if (!isControlled) {
            setInternalValue(nextValue);
        }

        onChange?.(nextValue);
    };

    const handleOptionChange = (optionValue: string, checked: boolean) => {
        const nextValue = checked
            ? [...selectedValues, optionValue]
            : selectedValues.filter((item) => item !== optionValue);

        updateValue(nextValue);
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const nextValue = [
                ...new Set([
                    ...selectedValues,
                    ...enabledOptions.map((option) => option.value),
                ]),
            ];

            updateValue(nextValue);
        } else {
            const enabledValues = new Set(
                enabledOptions.map((option) => option.value),
            );

            updateValue(
                selectedValues.filter((item) => !enabledValues.has(item)),
            );
        }
    };

    const classes = [
        'poms-checkbox-group',
        `poms-checkbox-group--${orientation}`,
        `poms-checkbox-group--${size}`,
        invalid || error ? 'poms-checkbox-group--invalid' : '',
        disabled ? 'poms-checkbox-group--disabled' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            className={classes}
            role="group"
            aria-label={label}
            aria-describedby={error ? `${label}-error` : undefined}
            {...rest}
        >
            {(label || description) && (
                <div className="poms-checkbox-group__header">
                    {label && (
                        <div className="poms-checkbox-group__label">
                            {label}
                            {required && (
                                <span className="poms-checkbox-group__required">
                                    *
                                </span>
                            )}
                        </div>
                    )}

                    {description && (
                        <div className="poms-checkbox-group__description">
                            {description}
                        </div>
                    )}
                </div>
            )}

            {showSelectAll && enabledOptions.length > 0 && (
                <div className="poms-checkbox-group__select-all">
                    <Checkbox
                        label={selectAllLabel}
                        size={size}
                        checked={allSelected}
                        indeterminate={someSelected && !allSelected}
                        disabled={disabled}
                        onChange={(event) =>
                            handleSelectAll(event.target.checked)
                        }
                    />
                </div>
            )}

            <div className="poms-checkbox-group__options">
                {options.map((option) => (
                    <Checkbox
                        key={option.value}
                        label={option.label}
                        description={option.description}
                        value={option.value}
                        size={size}
                        checked={selectedValues.includes(option.value)}
                        disabled={disabled || option.disabled}
                        invalid={invalid || Boolean(error)}
                        onChange={(event) =>
                            handleOptionChange(
                                option.value,
                                event.target.checked,
                            )
                        }
                    />
                ))}
            </div>

            {error && (
                <div
                    id={`${label}-error`}
                    className="poms-checkbox-group__error"
                    role="alert"
                >
                    {error}
                </div>
            )}
        </div>
    );
};

export default CheckboxGroup;
