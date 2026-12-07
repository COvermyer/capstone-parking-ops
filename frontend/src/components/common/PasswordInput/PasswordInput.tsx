
import React, {
    forwardRef,
    useState,
} from 'react';

import './PasswordInput.css';
import { PasswordInputProps } from './PasswordInput.types';

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
    (
        {
            size = 'md',
            invalid = false,
            fullWidth = false,
            showPasswordLabel = 'Show password',
            hidePasswordLabel = 'Hide password',
            disabled = false,
            className = '',
            ...rest
        },
        forwardedRef,
    ) => {
        const [visible, setVisible] = useState(false);

        const classes = [
            'poms-password-input',
            `poms-password-input--${size}`,
            fullWidth ? 'poms-password-input--full-width' : '',
            invalid ? 'poms-password-input--invalid' : '',
            disabled ? 'poms-password-input--disabled' : '',
            className,
        ]
            .filter(Boolean)
            .join(' ');

        const toggleLabel = visible
            ? hidePasswordLabel
            : showPasswordLabel;

        return (
            <div className={classes}>
                <input
                    {...rest}
                    ref={forwardedRef}
                    type={visible ? 'text' : 'password'}
                    className="poms-password-input__field"
                    disabled={disabled}
                    aria-invalid={invalid || undefined}
                />

                <button
                    type="button"
                    className="poms-password-input__toggle"
                    onClick={() => setVisible((previous) => !previous)}
                    disabled={disabled}
                    aria-label={toggleLabel}
                    aria-pressed={visible}
                    title={toggleLabel}
                >
                    {visible ? (
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M3 3L21 21" />
                            <path d="M10.6 10.6A2 2 0 0013.4 13.4" />
                            <path d="M9.9 5.2A10.5 10.5 0 0112 5c5.5 0 9 7 9 7a14.8 14.8 0 01-3.1 3.8" />
                            <path d="M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a10 10 0 003.2-.5" />
                        </svg>
                    ) : (
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    )}
                </button>
            </div>
        );
    },
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
