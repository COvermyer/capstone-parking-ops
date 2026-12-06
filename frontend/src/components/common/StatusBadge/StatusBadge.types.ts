
import { HTMLAttributes, ReactNode } from 'react';

export type StatusBadgeVariant =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

export type StatusBadgeSize = 'sm' | 'md';

export interface StatusBadgeProps
  extends HTMLAttributes<HTMLSpanElement> {
  label: ReactNode;
  variant?: StatusBadgeVariant;
  size?: StatusBadgeSize;
  dot?: boolean;
}
