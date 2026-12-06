
import React from 'react';

import './LoadingState.css';
import { LoadingStateProps } from './LoadingState.types';

const LoadingState: React.FC<LoadingStateProps> = ({
    message = 'Loading...',
    size = 'md',
    variant = 'block',
    fullHeight = false,
    className = '',
    ...rest
}) => {
    const classes = [
        'poms-loading-state',
        `poms-loading-state--${size}`,
        `poms-loading-state--${variant}`,
        fullHeight ? 'poms-loading-state--full-height' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            className={classes}
            role="status"
            aria-live="polite"
            {...rest}
        >
            <span
                className="poms-loading-state__spinner"
                aria-hidden="true"
            />

            {message && (
                <span className="poms-loading-state__message">
                    {message}
                </span>
            )}
        </div>
    );
};

export default LoadingState;
