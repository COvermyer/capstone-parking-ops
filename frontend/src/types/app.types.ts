
/**
 * Standard application status.
 */
export type RecordStatus =
    | 'active'
    | 'inactive'
    | 'pending'
    | 'expired'
    | 'suspended'
    | 'cancelled';

/**
 * Standard CRUD operation state.
 */
export type OperationState =
    | 'idle'
    | 'loading'
    | 'success'
    | 'error';

/**
 * Standard notification severity.
 */
export type NotificationType =
    | 'success'
    | 'error'
    | 'warning'
    | 'info';

/**
 * Standard confirmation dialog configuration.
 */
export interface ConfirmationConfig {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'primary' | 'danger';
    onConfirm: () => void | Promise<void>;
}
