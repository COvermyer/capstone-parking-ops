import React from "react";
import { ButtonProps } from "./Button.types";
import './Button.css';

const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled = false,
    children,
    className = '',
    type = 'button',
    ...props
}) => {
    const buttonClasses = [
        'poms-button',
        `poms-button--${variant}`,
        `poms-button--${size}`,
        fullWidth ? 'poms-button--full-width' : '',
        loading ? 'poms-button--loading' : '',
        className,
    ]
    .filter(Boolean)
    .join(' ');

    return (
    <button    
        type={type}
        className={buttonClasses}
        disabled={disabled || loading}
        {...props}
    >
        {loading && (
            <span 
                className="poms-button__spinner"
                aria-hidden="true"
            />
        )}

        {!loading && leftIcon && (
            <span className="poms-button__icon">
                {leftIcon}
            </span>
        )}

        <span className="poms-button__label">
            {children}
        </span>

        {!loading && rightIcon && (
            <span className="poms-button__icon">
                {rightIcon}
            </span>
        )}
    </button>
    );
};

export default Button;