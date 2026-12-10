import React from 'react';
import { PageContainerProps } from './PageContainer.types';
import './PageContainer.css';

const PageContainer: React.FC<PageContainerProps> = ({
    children,
    maxWidth = 'wide',
    spacing = 'comfortable',
    className = '',
    ...rest
}) => {
    const containerClasses = [
        'poms-page-container',
        `poms-page-container--${maxWidth}`,
        `poms-page-container--${spacing}`,
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            className={containerClasses}
            {...rest}
        >
            {children}
        </div>
    );
};

export default PageContainer;