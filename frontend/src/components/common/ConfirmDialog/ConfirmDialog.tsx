
import React, { useState } from 'react';

import './ConfirmDialog.css';

import Modal from '../Modal';
import Button from '../Button';

import { ConfirmDialogProps } from './ConfirmDialog.types';

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Confirm Action',
    message = 'Are you sure you want to continue?',
    warning,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'primary',
    loading = false,
    closeOnBackdrop = false,
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isBusy = loading || isSubmitting;

    const handleConfirm = async () => {
        if (isBusy) {
            return;
        }

        try {
            setIsSubmitting(true);
            await onConfirm();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isBusy) {
            onClose();
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={title}
            size="sm"
            closeOnBackdrop={closeOnBackdrop && !isBusy}
            closeOnEscape={!isBusy}
            showCloseButton={!isBusy}
            className="poms-confirm-dialog"
        >
            <div className="poms-confirm-dialog__content">
                <div className="poms-confirm-dialog__message">
                    {message}
                </div>

                {warning && (
                    <div className="poms-confirm-dialog__warning">
                        {warning}
                    </div>
                )}
            </div>

            <div className="poms-confirm-dialog__footer">
                <Button
                    variant="secondary"
                    onClick={handleClose}
                    disabled={isBusy}
                >
                    {cancelText}
                </Button>

                <Button
                    variant={variant === 'danger' ? 'danger' : 'primary'}
                    onClick={handleConfirm}
                    loading={isBusy}
                    disabled={isBusy}
                >
                    {confirmText}
                </Button>
            </div>
        </Modal>
    );
};

export default ConfirmDialog;
