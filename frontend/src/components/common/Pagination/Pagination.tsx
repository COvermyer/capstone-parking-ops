
import React from 'react';

import './Pagination.css';
import { PaginationProps } from './Pagination.types';

const Pagination: React.FC<PaginationProps> = ({
    page,
    pageSize,
    totalItems,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = [10, 25, 50, 100],
    showPageSize = true,
    siblingCount = 1,
    className = '',
    ...rest
}) => {
    const totalPages = Math.max(
        1,
        Math.ceil(totalItems / pageSize),
    );

    const currentPage = Math.min(
        Math.max(1, page),
        totalPages,
    );

    const startItem =
        totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(
        currentPage * pageSize,
        totalItems,
    );

    const getPageNumbers = (): (number | 'ellipsis')[] => {
        const pages: (number | 'ellipsis')[] = [];

        const start = Math.max(2, currentPage - siblingCount);
        const end = Math.min(
            totalPages - 1,
            currentPage + siblingCount,
        );

        pages.push(1);

        if (start > 2) {
            pages.push('ellipsis');
        }

        for (let pageNumber = start; pageNumber <= end; pageNumber++) {
            pages.push(pageNumber);
        }

        if (end < totalPages - 1) {
            pages.push('ellipsis');
        }

        if (totalPages > 1) {
            pages.push(totalPages);
        }

        return pages;
    };

    const classes = [
        'poms-pagination',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={classes} {...rest}>
            <div className="poms-pagination__summary">
                <span>
                    Showing <strong>{startItem}</strong> to{' '}
                    <strong>{endItem}</strong> of{' '}
                    <strong>{totalItems}</strong> records
                </span>

                {showPageSize && onPageSizeChange && (
                    <label className="poms-pagination__page-size">
                        <span>Rows per page</span>

                        <select
                            value={pageSize}
                            onChange={(event) =>
                                onPageSizeChange(
                                    Number(event.target.value),
                                )
                            }
                        >
                            {pageSizeOptions.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            <nav
                className="poms-pagination__navigation"
                aria-label="Pagination"
            >
                <button
                    type="button"
                    className="poms-pagination__button"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    aria-label="Previous page"
                >
                    Previous
                </button>

                {getPageNumbers().map((item, index) =>
                    item === 'ellipsis' ? (
                        <span
                            key={`ellipsis-${index}`}
                            className="poms-pagination__ellipsis"
                            aria-hidden="true"
                        >
                            ...
                        </span>
                    ) : (
                        <button
                            key={item}
                            type="button"
                            className={[
                                'poms-pagination__button',
                                currentPage === item
                                    ? 'poms-pagination__button--active'
                                    : '',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                            onClick={() => onPageChange(item)}
                            aria-current={
                                currentPage === item ? 'page' : undefined
                            }
                            aria-label={`Page ${item}`}
                        >
                            {item}
                        </button>
                    ),
                )}

                <button
                    type="button"
                    className="poms-pagination__button"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    aria-label="Next page"
                >
                    Next
                </button>
            </nav>
        </div>
    );
};

export default Pagination;
