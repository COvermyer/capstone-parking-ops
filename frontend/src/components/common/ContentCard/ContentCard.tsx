
import React from 'react';

import './ContentCard.css';
import { ContentCardProps } from './ContentCard.types';

const ContentCard: React.FC<ContentCardProps> = ({
    title,
    description,
    headerAction,
    footer,
    children,
    padding = 'md',
    className = '',
    ...rest
}) => {
    const cardClasses = [
        'poms-content-card',
        `poms-content-card--padding-${padding}`,
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const hasHeader = title || description || headerAction;

    return (
        <section className={cardClasses} {...rest}>
            {hasHeader && (
                <div className="poms-content-card__header">
                    <div className="poms-content-card__heading">
                        {title && (
                            <h2 className="poms-content-card__title">
                                {title}
                            </h2>
                        )}

                        {description && (
                            <p className="poms-content-card__description">
                                {description}
                            </p>
                        )}
                    </div>

                    {headerAction && (
                        <div className="poms-content-card__action">
                            {headerAction}
                        </div>
                    )}
                </div>
            )}

            <div className="poms-content-card__body">
                {children}
            </div>

            {footer && (
                <div className="poms-content-card__footer">
                    {footer}
                </div>
            )}
        </section>
    );
};

export default ContentCard;
