
import React, {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
} from 'react';

import { CheckboxProps } from './Checkbox.types';
import './Checkbox.css';

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      size = 'md',
      invalid = false,
      indeterminate = false,
      disabled = false,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => inputRef.current!);

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const checkboxClasses = [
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
        htmlFor={inputId}
        className={checkboxClasses}
      >
        <input
          {...props}
          ref={inputRef}
          id={inputId}
          type="checkbox"
          className="poms-checkbox__input"
          disabled={disabled}
          aria-invalid={invalid || undefined}
        />

        <span
          className="poms-checkbox__indicator"
          aria-hidden="true"
        />

        {label && (
          <span className="poms-checkbox__label">
            {label}
          </span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export default Checkbox;
