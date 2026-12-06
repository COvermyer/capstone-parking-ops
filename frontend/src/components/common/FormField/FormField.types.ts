
import { ReactNode } from 'react';

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  description?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}
