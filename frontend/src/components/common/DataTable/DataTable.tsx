
import React from 'react';

import './DataTable.css';
import {
    DataTableProps,
    DataTableSort,
} from './DataTable.types';

import LoadingState from '../LoadingState';
import EmptyState from '../EmptyState';
import ErrorState from '../ErrorState';

function DataTable<T>({
    columns,
    data,
    rowKey,
    loading = false,
    error = false,
    emptyMessage = 'No records are available.',
    sort,
    onSortChange,
    onRowClick,
    className = '',
}: DataTableProps<T>) {
    const getRowKey = (row: T): string | number => {
        if (typeof rowKey === 'function') {
            return rowKey(row);
        }

        return String(row[rowKey]);
    };

    const handleSort = (key: string) => {
        if (!onSortChange) {
            return;
        }

        let nextSort: DataTableSort;

        if (sort?.key === key) {
            nextSort = {
                key,
                direction:
                    sort.direction === 'asc' ? 'desc' : 'asc',
            };
        } else {
            nextSort = {
                key,
                direction: 'asc',
            };
        }

        onSortChange(nextSort);
    };

    const tableClasses = [
        'poms-data-table',
        onRowClick ? 'poms-data-table--clickable' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    if (loading) {
        return (
            <div className={tableClasses}>
                <LoadingState
                    message="Loading records..."
                    fullHeight
                />
            </div>
        );
    }

    if (error) {
        return (
            <div className={tableClasses}>
                <ErrorState
                    compact
                    title="Unable to load records"
                    message="There was a problem retrieving the data."
                />
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className={tableClasses}>
                <EmptyState
                    compact
                    title="No records found"
                    description={emptyMessage}
                />
            </div>
        );
    }

    return (
        <div className={tableClasses}>
            <div className="poms-data-table__scroll">
                <table>
                    <thead>
                        <tr>
                            {columns.map((column, index) => {
                                const key = String(column.key);
                                const isSorted = sort?.key === key;

                                return (
                                    <th
                                        key={key}
                                        style={{
                                            width: column.width,
                                            textAlign:
                                                column.align ?? 'left',
                                        }}
                                        aria-sort={
                                            isSorted
                                                ? sort.direction === 'asc'
                                                    ? 'ascending'
                                                    : 'descending'
                                                : column.sortable
                                                  ? 'none'
                                                  : undefined
                                        }
                                    >
                                        {column.sortable && onSortChange ? (
                                            <button
                                                type="button"
                                                className="poms-data-table__sort-button"
                                                onClick={() => handleSort(key)}
                                            >
                                                <span>{column.header}</span>

                                                <span
                                                    className="poms-data-table__sort-indicator"
                                                    aria-hidden="true"
                                                >
                                                    {isSorted
                                                        ? sort.direction === 'asc'
                                                            ? '▲'
                                                            : '▼'
                                                        : '↕'}
                                                </span>
                                            </button>
                                        ) : (
                                            column.header
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>

                    <tbody>
                        {data.map((row) => (
                            <tr
                                key={getRowKey(row)}
                                onClick={
                                    onRowClick
                                        ? () => onRowClick(row)
                                        : undefined
                                }
                                tabIndex={onRowClick ? 0 : undefined}
                                onKeyDown={
                                    onRowClick
                                        ? (event) => {
                                              if (
                                                  event.key === 'Enter' ||
                                                  event.key === ' '
                                              ) {
                                                  event.preventDefault();
                                                  onRowClick(row);
                                              }
                                          }
                                        : undefined
                                }
                            >
                                {columns.map((column) => {
                                    const key = String(column.key);

                                    const value = column.render
                                        ? column.render(row)
                                        : (row as Record<string, unknown>)[key] as React.ReactNode;

                                    return (
                                        <td
                                            key={key}
                                            style={{
                                                textAlign:
                                                    column.align ?? 'left',
                                            }}
                                        >
                                            {value ?? '—'}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DataTable;
