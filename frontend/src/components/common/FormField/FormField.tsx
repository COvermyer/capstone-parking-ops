
import React from 'react';
import { FormFieldProps } from './FormField.types';
import './FormField.css';

const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  required = false,
  description,
  error,
  children,
  className = '',
}) => {
  const fieldClasses = [
    'poms-form-field',
    error ? 'poms-form-field--invalid' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  return (
    <div className={fieldClasses}>
      <label
        htmlFor={id}
        className="poms-form-field__label"
      >
        {label}

        {required && (
          <span
            className="poms-form-field__required"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>

      <div className="poms-form-field__control">
        {children}
      </div>

      {description && (
        <span
          id={descriptionId}
          className="poms-form-field__description"
        >
          {description}
        </span>
      )}

      {error && (
        <span
          id={errorId}
          className="poms-form-field__error"
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
};

export default FormField;
