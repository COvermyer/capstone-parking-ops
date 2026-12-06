
import React from 'react';
import { SelectProps } from './Select.types';
import './Select.css';

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      size = 'md',
      invalid = false,
      fullWidth = true,
      placeholder,
      options,
      children,
      disabled = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const selectClasses = [
      'poms-select-wrapper',
      `poms-select-wrapper--${size}`,
      fullWidth ? 'poms-select-wrapper--full-width' : '',
      invalid ? 'poms-select-wrapper--invalid' : '',
      disabled ? 'poms-select-wrapper--disabled' : '',
      props.multiple ? 'poms-select-wrapper--multiple' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={selectClasses}>
        <select
          ref={ref}
          className="poms-select"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          {...props}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}

          {options?.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}

          {children}
        </select>
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
