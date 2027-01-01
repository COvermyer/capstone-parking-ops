
import React, {
    forwardRef,
    useEffect,
    useId,
    useRef,
} from 'react';
import { createPortal } from 'react-dom';

import './Modal.css';
import {
    ModalProps,
} from './Modal.types';

const FOCUSABLE_ELEMENTS = [
    'a[href]',
    'area[href]',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'button:not([disabled])',
    'iframe',
    'object',
    'embed',
    '[contenteditable="true"]',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

const Modal = forwardRef<HTMLDivElement, ModalProps>(
    (
        {
            isOpen,
            onClose,
            title,
            description,
            children,
            footer,
            size = 'md',
            closeOnBackdrop = true,
            closeOnEscape = true,
            showCloseButton = true,
            ariaLabel,
            className = '',
        },
        forwardedRef,
    ) => {
        const generatedId = useId();

        const dialogRef = useRef<HTMLDivElement>(null);
        const previousActiveElementRef = useRef<HTMLElement | null>(null);
        const onCloseRef = useRef(onClose);

        const titleId = `${generatedId}-title`;
        const descriptionId = `${generatedId}-description`;

        // Keep the latest callback without restarting the modal lifecycle effect.
        useEffect(() => {
            onCloseRef.current = onClose;
        }, [onClose]);

        // Merge the internal and forwarded refs.
        const setDialogRef = (element: HTMLDivElement | null) => {
            dialogRef.current = element;

            if (typeof forwardedRef === 'function') {
                forwardedRef(element);
            } else if (forwardedRef) {
                forwardedRef.current = element;
            }
        };

        useEffect(() => {
            if (!isOpen) {
                return;
            }

            const dialog = dialogRef.current;

            if (!dialog) {
                return;
            }

            // Store the element that had focus before opening.
            previousActiveElementRef.current =
                document.activeElement instanceof HTMLElement
                    ? document.activeElement
                    : null;

            // Prevent background scrolling.
            const previousBodyOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';

            // Move focus into the modal.
            const focusableElements =
                dialog.querySelectorAll<HTMLElement>(
                    FOCUSABLE_ELEMENTS,
                );

            if (focusableElements.length > 0) {
                focusableElements[0].focus();
            } else {
                dialog.focus();
            }

            const handleKeyDown = (event: KeyboardEvent) => {
                if (event.key === 'Escape' && closeOnEscape) {
                    event.preventDefault();
                    onCloseRef.current();
                    return;
                }

                if (event.key !== 'Tab') {
                    return;
                }

                const currentFocusableElements =
                    dialog.querySelectorAll<HTMLElement>(
                        FOCUSABLE_ELEMENTS,
                    );

                const visibleFocusableElements = Array.from(
                    currentFocusableElements,
                ).filter(
                    (element) =>
                        element.offsetWidth > 0 ||
                        element.offsetHeight > 0 ||
                        element === document.activeElement,
                );

                if (visibleFocusableElements.length === 0) {
                    event.preventDefault();
                    dialog.focus();
                    return;
                }

                const firstElement = visibleFocusableElements[0];
                const lastElement =
                    visibleFocusableElements[
                        visibleFocusableElements.length - 1
                    ];

                if (
                    event.shiftKey &&
                    document.activeElement === firstElement
                ) {
                    event.preventDefault();
                    lastElement.focus();
                } else if (
                    !event.shiftKey &&
                    document.activeElement === lastElement
                ) {
                    event.preventDefault();
                    firstElement.focus();
                }
            };

            document.addEventListener('keydown', handleKeyDown);

            return () => {
                document.removeEventListener('keydown', handleKeyDown);

                // Restore the previous body scrolling behavior.
                document.body.style.overflow = previousBodyOverflow;

                // Return focus to the element that opened the modal.
                if (previousActiveElementRef.current?.isConnected) {
                    previousActiveElementRef.current.focus();
                }
            };
        }, [isOpen, closeOnEscape]);

        if (!isOpen) {
            return null;
        }

        const handleBackdropMouseDown = (
            event: React.MouseEvent<HTMLDivElement>,
        ) => {
            if (
                closeOnBackdrop &&
                event.target === event.currentTarget
            ) {
                onCloseRef.current();
            }
        };

        const modalClasses = [
            'poms-modal',
            `poms-modal--${size}`,
            className,
        ]
            .filter(Boolean)
            .join(' ');

        return createPortal(
            <div
                className="poms-modal-backdrop"
                onMouseDown={handleBackdropMouseDown}
            >
                <div
                    ref={setDialogRef}
                    className={modalClasses}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={title ? titleId : undefined}
                    aria-describedby={
                        description ? descriptionId : undefined
                    }
                    aria-label={!title ? ariaLabel : undefined}
                    tabIndex={-1}
                >
                    {(title || showCloseButton) && (
                        <div className="poms-modal__header">
                            {title && (
                                <h2
                                    id={titleId}
                                    className="poms-modal__title"
                                >
                                    {title}
                                </h2>
                            )}

                            {showCloseButton && (
                                <button
                                    type="button"
                                    className="poms-modal__close"
                                    onClick={() => onCloseRef.current()}
                                    aria-label="Close modal"
                                >
                                    <span aria-hidden="true">
                                        &times;
                                    </span>
                                </button>
                            )}
                        </div>
                    )}

                    {description && (
                        <div
                            id={descriptionId}
                            className="poms-modal__description"
                        >
                            {description}
                        </div>
                    )}

                    <div className="poms-modal__body">
                        {children}
                    </div>

                    {footer && (
                        <div className="poms-modal__footer">
                            {footer}
                        </div>
                    )}
                </div>
            </div>,
            document.body,
        );
    },
);

Modal.displayName = 'Modal';

export default Modal;
