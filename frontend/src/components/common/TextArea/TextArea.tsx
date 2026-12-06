
import React from 'react';
import { TextAreaProps } from './TextArea.types';
import './TextArea.css';

const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      size = 'md',
      resize = 'vertical',
      invalid = false,
      fullWidth = true,
      disabled = false,
      className = '',
      rows = 4,
      ...props
    },
    ref
  ) => {
    const textAreaClasses = [
      'poms-textarea',
      `poms-textarea--${size}`,
      `poms-textarea--resize-${resize}`,
      fullWidth ? 'poms-textarea--full-width' : '',
      invalid ? 'poms-textarea--invalid' : '',
      disabled ? 'poms-textarea--disabled' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <textarea
        ref={ref}
        className={textAreaClasses}
        disabled={disabled}
        rows={rows}
        aria-invalid={invalid || undefined}
        {...props}
      />
    );
  }
);

TextArea.displayName = 'TextArea';

export default TextArea;
