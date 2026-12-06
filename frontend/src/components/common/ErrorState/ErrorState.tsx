
import React from 'react';

import './ErrorState.css';
import { ErrorStateProps } from './ErrorState.types';

const ErrorState: React.FC<ErrorStateProps> = ({
    title = 'Something went wrong',
    message = 'We were unable to complete your request. Please try again.',
    icon,
    retryAction,
    compact = false,
    className = '',
    ...rest
}) => {
    const classes = [
        'poms-error-state',
        compact ? 'poms-error-state--compact' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            className={classes}
            role="alert"
            {...rest}
        >
            {icon && (
                <div
                    className="poms-error-state__icon"
                    aria-hidden="true"
                >
                    {icon}
                </div>
            )}

            <h3 className="poms-error-state__title">
                {title}
            </h3>

            {message && (
                <p className="poms-error-state__message">
                    {message}
                </p>
            )}

            {retryAction && (
                <div className="poms-error-state__action">
                    {retryAction}
                </div>
            )}
        </div>
    );
};

export default ErrorState;
