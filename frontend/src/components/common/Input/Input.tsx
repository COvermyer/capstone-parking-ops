
import React from 'react';
import { InputProps } from './Input.types';
import './Input.css';

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      size = 'md',
      invalid = false,
      fullWidth = true,
      leftElement,
      rightElement,
      disabled = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const wrapperClasses = [
      'poms-input-wrapper',
      `poms-input-wrapper--${size}`,
      fullWidth ? 'poms-input-wrapper--full-width' : '',
      invalid ? 'poms-input-wrapper--invalid' : '',
      disabled ? 'poms-input-wrapper--disabled' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={wrapperClasses}>
        {leftElement && (
          <span className="poms-input__element poms-input__element--left">
            {leftElement}
          </span>
        )}

        <input
          ref={ref}
          className="poms-input"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          {...props}
        />

        {rightElement && (
          <span className="poms-input__element poms-input__element--right">
            {rightElement}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
