
import { ReactNode } from 'react';

export type ConfirmDialogVariant = 'primary' | 'danger';

export interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void | Promise<void>;

    title?: string;
    message?: ReactNode;
    warning?: ReactNode;

    confirmText?: string;
    cancelText?: string;

    variant?: ConfirmDialogVariant;
    loading?: boolean;
    closeOnBackdrop?: boolean;
}
