import React, { useId } from 'react';
import { PageSectionProps } from './PageSection.types';
import './PageSection.css';

const PageSection: React.FC<PageSectionProps> = ({
    children,
    title,
    description,
    actions,
    headingLevel = 'h2',
    divider = false,
    className = '',
    ...rest
}) => {
    const headingId = useId();

    const sectionClasses = [
        'poms-page-section',
        divider && 'poms-page-section--divider',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const HeadingTag = headingLevel;

    const hasHeader = title || description || actions;

    return (
        <section
            className={sectionClasses}
            aria-labelledby={title ? headingId : undefined}
            {...rest}
        >
            {hasHeader && (
                <div className="poms-page-section__header">
                    <div className="poms-page-section__heading">
                        {title && (
                            <HeadingTag
                                id={headingId}
                                className="poms-page-section__title"
                            >
                                {title}
                            </HeadingTag>
                        )}

                        {description && (
                            <p className="poms-page-section__description">
                                {description}
                            </p>
                        )}
                    </div>

                    {actions && (
                        <div className="poms-page-section__actions">
                            {actions}
                        </div>
                    )}
                </div>
            )}

            <div className="poms-page-section__content">
                {children}
            </div>
        </section>
    );
};

export default PageSection;