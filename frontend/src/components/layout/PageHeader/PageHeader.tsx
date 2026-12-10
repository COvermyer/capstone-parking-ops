import React, { useId } from 'react';
import { PageHeaderProps } from './PageHeader.types';
import './PageHeader.css';

const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    description,
    eyebrow,
    breadcrumbs,
    actions,
    className = '',
    ...rest
}) => {
    const titleId = useId();

    const headerClasses = [
        'poms-page-header',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <header
            className={headerClasses}
            aria-labelledby={titleId}
            {...rest}
        >
            {breadcrumbs && (
                <div className="poms-page-header__breadcrumbs">
                    {breadcrumbs}
                </div>
            )}

            <div className="poms-page-header__content">
                <div className="poms-page-header__heading">
                    {eyebrow && (
                        <span className="poms-page-header__eyebrow">
                            {eyebrow}
                        </span>
                    )}

                    <h1
                        id={titleId}
                        className="poms-page-header__title"
                    >
                        {title}
                    </h1>

                    {description && (
                        <p className="poms-page-header__description">
                            {description}
                        </p>
                    )}
                </div>

                {actions && (
                    <div className="poms-page-header__actions">
                        {actions}
                    </div>
                )}
            </div>
        </header>
    );
};

export default PageHeader;