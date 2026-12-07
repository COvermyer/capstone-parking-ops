
import React from 'react';

import './FilterBar.css';
import { FilterBarProps } from './FilterBar.types';

const FilterBar: React.FC<FilterBarProps> = ({
    search,
    children,
    actions,
    activeFilterCount = 0,
    onClearFilters,
    clearFiltersLabel = 'Clear filters',
    compact = false,
    className = '',
    ...rest
}) => {
    const classes = [
        'poms-filter-bar',
        compact ? 'poms-filter-bar--compact' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const showClearFilters =
        activeFilterCount > 0 && Boolean(onClearFilters);

    return (
        <div className={classes} {...rest}>
            <div className="poms-filter-bar__main">
                <div className="poms-filter-bar__controls">
                    {search && (
                        <div className="poms-filter-bar__search">
                            {search}
                        </div>
                    )}

                    {children && (
                        <div className="poms-filter-bar__filters">
                            {children}
                        </div>
                    )}

                    {showClearFilters && (
                        <button
                            type="button"
                            className="poms-filter-bar__clear"
                            onClick={onClearFilters}
                        >
                            {clearFiltersLabel}
                            {activeFilterCount > 0 && (
                                <span className="poms-filter-bar__count">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>
                    )}
                </div>

                {actions && (
                    <div className="poms-filter-bar__actions">
                        {actions}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FilterBar;
