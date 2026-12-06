
import { TextareaHTMLAttributes } from 'react';

export type TextAreaSize = 'sm' | 'md' | 'lg';

export type TextAreaResize =
  | 'none'
  | 'vertical'
  | 'horizontal'
  | 'both';

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: TextAreaSize;
  resize?: TextAreaResize;
  invalid?: boolean;
  fullWidth?: boolean;
}
