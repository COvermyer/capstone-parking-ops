
import React, {
    forwardRef,
    useEffect,
    useRef,
} from 'react';

import './Checkbox.css';
import { CheckboxProps } from './Checkbox.types';

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
    (
        {
            label,
            description,
            size = 'md',
            invalid = false,
            indeterminate = false,
            disabled = false,
            checked,
            defaultChecked,
            className = '',
            id,
            ...rest
        },
        forwardedRef,
    ) => {
        const inputRef = useRef<HTMLInputElement | null>(null);

        useEffect(() => {
            if (inputRef.current) {
                inputRef.current.indeterminate = indeterminate;
            }
        }, [indeterminate]);

        const setInputRef = (element: HTMLInputElement | null) => {
            inputRef.current = element;

            if (typeof forwardedRef === 'function') {
                forwardedRef(element);
            } else if (forwardedRef) {
                forwardedRef.current = element;
            }
        };

        const generatedId = React.useId();
        const inputId = id || `poms-checkbox-${generatedId}`;

        const classes = [
            'poms-checkbox',
            `poms-checkbox--${size}`,
            invalid ? 'poms-checkbox--invalid' : '',
            disabled ? 'poms-checkbox--disabled' : '',
            className,
        ]
            .filter(Boolean)
            .join(' ');

        return (
            <label
                className={classes}
                htmlFor={inputId}
            >
                <input
                    {...rest}
                    ref={setInputRef}
                    id={inputId}
                    type="checkbox"
                    className="poms-checkbox__input"
                    checked={checked}
                    defaultChecked={defaultChecked}
                    disabled={disabled}
                    aria-invalid={invalid || undefined}
                />

                <span
                    className="poms-checkbox__control"
                    aria-hidden="true"
                >
                    <svg
                        className="poms-checkbox__check"
                        viewBox="0 0 16 16"
                        fill="none"
                    >
                        <path
                            d="M3 8.5L6.5 12L13 4.5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>

                    <span className="poms-checkbox__indeterminate" />
                </span>

                {(label || description) && (
                    <span className="poms-checkbox__content">
                        {label && (
                            <span className="poms-checkbox__label">
                                {label}
                            </span>
                        )}

                        {description && (
                            <span className="poms-checkbox__description">
                                {description}
                            </span>
                        )}
                    </span>
                )}
            </label>
        );
    },
);

Checkbox.displayName = 'Checkbox';

export default Checkbox;
