
import { ReactNode, FieldsetHTMLAttributes } from 'react';

export type RadioGroupSize = 'sm' | 'md' | 'lg';

export type RadioGroupOrientation = 'vertical' | 'horizontal';

export interface RadioOption {
  label: ReactNode;
  value: string;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps
  extends Omit<
    FieldsetHTMLAttributes<HTMLFieldSetElement>,
    'onChange'
  > {
  options: RadioOption[];
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  legend?: ReactNode;
  orientation?: RadioGroupOrientation;
  size?: RadioGroupSize;
  invalid?: boolean;
  required?: boolean;
}
