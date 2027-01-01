
import React, { useEffect, useState } from 'react';

import {
    Button,
    DataTable,
    Input,
    Modal
} from '../../common';

import type {
    DataTableColumn
} from '../../common/DataTable/DataTable.types';

import userService from '../../../services/user.service';

import {
    User,
    UserPagination
} from '../../../models/user.model';

import './UserSearchModal.css';

interface UserSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (user: User) => void;
}

const PAGE_SIZE = 5;
const SEARCH_DEBOUNCE_MS = 300;

const UserSearchModal: React.FC<UserSearchModalProps> = ({
    isOpen,
    onClose,
    onSelect
}) => {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const [users, setUsers] = useState<User[]>([]);

    const [pagination, setPagination] =
        useState<UserPagination>({
            page: 1,
            pageSize: PAGE_SIZE,
            totalRecords: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false
        });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    // Reset the modal whenever it is opened.
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        setSearch('');
        setDebouncedSearch('');
        setUsers([]);
        setError(false);

        setPagination({
            page: 1,
            pageSize: PAGE_SIZE,
            totalRecords: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false
        });
    }, [isOpen]);

    // Debounce search input.
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const timeout = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPagination((current) => ({
                ...current,
                page: 1
            }));
        }, SEARCH_DEBOUNCE_MS);

        return () => window.clearTimeout(timeout);
    }, [search, isOpen]);

    // Retrieve users whenever the search or page changes.
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        let cancelled = false;

        const fetchUsers = async () => {
            setLoading(true);
            setError(false);

            try {
                const response = await userService.searchUsers({
                    page: pagination.page,
                    pageSize: PAGE_SIZE,
                    filters: debouncedSearch
                        ? { search: debouncedSearch }
                        : undefined
                });

                if (cancelled) {
                    return;
                }

                setUsers(response.users);
                setPagination(response.pagination);
            } catch (err) {
                if (cancelled) {
                    return;
                }

                console.error(
                    '[UserSearchModal] Failed to search users:',
                    err
                );

                setUsers([]);
                setError(true);
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchUsers();

        return () => {
            cancelled = true;
        };
    }, [
        isOpen,
        debouncedSearch,
        pagination.page
    ]);

    // User table columns.
    const columns: DataTableColumn<User>[] = [
        {
            key: 'first_name',
            header: 'Name',
            render: (user) => (
                <div className="poms-user-search__name">
                    <strong>
                        {user.first_name} {user.last_name}
                    </strong>
                </div>
            )
        },
        {
            key: 'company_id',
            header: 'Company ID',
            width: '120px'
        },
        {
            key: 'username',
            header: 'Username',
            width: '140px'
        },
        {
            key: 'email',
            header: 'Email'
        }
    ];

    const handleSelect = (user: User) => {
        onSelect(user);
        onClose();
    };

    const handlePreviousPage = () => {
        if (!pagination.hasPreviousPage || loading) {
            return;
        }

        setPagination((current) => ({
            ...current,
            page: current.page - 1
        }));
    };

    const handleNextPage = () => {
        if (!pagination.hasNextPage || loading) {
            return;
        }

        setPagination((current) => ({
            ...current,
            page: current.page + 1
        }));
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Select User"
            description="Search for a user to associate with this vehicle."
            size="xl"
            footer={
                <div className="poms-user-search__footer">
                    <div className="poms-user-search__pagination">
                        <span>
                            Page {pagination.page} of{' '}
                            {Math.max(pagination.totalPages, 1)}
                        </span>

                        <div className="poms-user-search__pagination-buttons">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePreviousPage}
                                disabled={
                                    !pagination.hasPreviousPage ||
                                    loading
                                }
                            >
                                Previous
                            </Button>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleNextPage}
                                disabled={
                                    !pagination.hasNextPage ||
                                    loading
                                }
                            >
                                Next
                            </Button>
                        </div>
                    </div>

                    <Button
                        variant="secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                </div>
            }
        >
            <div className="poms-user-search">
                <div className="poms-user-search__controls">
                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by name or company ID..."
                        fullWidth
                    />
                </div>

                {error && (
                    <div className="poms-user-search__error">
                        Unable to retrieve users. Please try again.
                    </div>
                )}

                <DataTable
                    columns={columns}
                    data={users}
                    rowKey="user_id"
                    loading={loading}
                    error={error}
                    emptyMessage={
                        debouncedSearch
                            ? 'No users matched your search.'
                            : 'No users found.'
                    }
                    onRowClick={handleSelect}
                    className="poms-user-search__table"
                />

                <div className="poms-user-search__results">
                    {pagination.totalRecords} user
                    {pagination.totalRecords === 1 ? '' : 's'} found
                </div>
            </div>
        </Modal>
    );
};

export default UserSearchModal;
