
import React, { useId } from 'react';

import { RadioGroupProps } from './RadioGroup.types';
import './RadioGroup.css';

const RadioGroup = React.forwardRef<
  HTMLFieldSetElement,
  RadioGroupProps
>(
  (
    {
      options,
      name,
      value,
      defaultValue,
      onChange,
      legend,
      orientation = 'vertical',
      size = 'md',
      invalid = false,
      disabled = false,
      required = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const groupName = name || generatedId;

    const groupClasses = [
      'poms-radio-group',
      `poms-radio-group--${orientation}`,
      `poms-radio-group--${size}`,
      invalid ? 'poms-radio-group--invalid' : '',
      disabled ? 'poms-radio-group--disabled' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <fieldset
        {...props}
        ref={ref}
        className={groupClasses}
        disabled={disabled}
        aria-invalid={invalid || undefined}
      >
        {legend && (
          <legend className="poms-radio-group__legend">
            {legend}
            {required && (
              <span
                className="poms-radio-group__required"
                aria-hidden="true"
              >
                *
              </span>
            )}
          </legend>
        )}

        <div className="poms-radio-group__options">
          {options.map((option, index) => {
            const optionId = `${generatedId}-${index}`;

            return (
              <label
                key={option.value}
                htmlFor={optionId}
                className={[
                  'poms-radio-group__option',
                  option.disabled
                    ? 'poms-radio-group__option--disabled'
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <input
                  id={optionId}
                  type="radio"
                  name={groupName}
                  value={option.value}
                  checked={
                    value !== undefined
                      ? value === option.value
                      : undefined
                  }
                  defaultChecked={
                    value === undefined
                      ? defaultValue === option.value
                      : undefined
                  }
                  disabled={option.disabled}
                  required={required}
                  onChange={() => onChange?.(option.value)}
                  className="poms-radio-group__input"
                />

                <span
                  className="poms-radio-group__indicator"
                  aria-hidden="true"
                />

                <span className="poms-radio-group__content">
                  <span className="poms-radio-group__label">
                    {option.label}
                  </span>

                  {option.description && (
                    <span className="poms-radio-group__description">
                      {option.description}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  }
);

RadioGroup.displayName = 'RadioGroup';

export default RadioGroup;
