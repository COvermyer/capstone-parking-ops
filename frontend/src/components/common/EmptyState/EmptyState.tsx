
import React from 'react';

import './EmptyState.css';
import { EmptyStateProps } from './EmptyState.types';

const EmptyState: React.FC<EmptyStateProps> = ({
    title = 'No records found',
    description = 'There is currently no data to display.',
    icon,
    action,
    compact = false,
    className = '',
    ...rest
}) => {
    const classes = [
        'poms-empty-state',
        compact ? 'poms-empty-state--compact' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={classes} {...rest}>
            {icon && (
                <div
                    className="poms-empty-state__icon"
                    aria-hidden="true"
                >
                    {icon}
                </div>
            )}

            <h3 className="poms-empty-state__title">
                {title}
            </h3>

            {description && (
                <p className="poms-empty-state__description">
                    {description}
                </p>
            )}

            {action && (
                <div className="poms-empty-state__action">
                    {action}
                </div>
            )}
        </div>
    );
};

export default EmptyState;
