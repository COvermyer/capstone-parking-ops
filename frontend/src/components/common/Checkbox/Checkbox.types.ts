
import { InputHTMLAttributes, ReactNode } from 'react';

export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size'
  > {
  label?: ReactNode;
  size?: CheckboxSize;
  invalid?: boolean;
  indeterminate?: boolean;
}
