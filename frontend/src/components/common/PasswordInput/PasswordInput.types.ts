
import { InputHTMLAttributes } from 'react';

export type PasswordInputSize = 'sm' | 'md' | 'lg';

export interface PasswordInputProps
    extends Omit<
        InputHTMLAttributes<HTMLInputElement>,
        'type' | 'size'
    > {
    size?: PasswordInputSize;
    invalid?: boolean;
    fullWidth?: boolean;

    showPasswordLabel?: string;
    hidePasswordLabel?: string;
}
