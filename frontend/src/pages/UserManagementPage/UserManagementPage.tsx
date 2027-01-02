
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    DataTable,
    DataTableColumn,
    FilterBar,
    Pagination,
    SearchInput,
} from '../../components/common';

import { PageHeader } from '../../components/layout';

import userService from '../../services/user.service';

import {
    SearchUsersResponse,
    User,
    UserSearchFilters,
} from '../../models/user.model';

import './UserManagementPage.css';

const ROLE_OPTIONS = [
    { label: 'All Roles', value: '' },
    { label: 'User', value: 'USER' },
    { label: 'Administrator', value: 'ADMIN' },
    { label: 'System Administrator', value: 'SYSADMIN' },
];

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const formatDate = (date?: string): string => {
    if (!date) {
        return '—';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return '—';
    }

    return parsedDate.toLocaleDateString();
};

const UserManagementPage: React.FC = () => {
    const navigate = useNavigate();

    // Search and filter state
    const [searchValue, setSearchValue] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [role, setRole] = useState('');
    const [companyId, setCompanyId] = useState('');

    // Pagination state
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Results state
    const [users, setUsers] = useState<User[]>([]);
    const [pagination, setPagination] =
        useState<SearchUsersResponse['pagination'] | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    /**
     * Executes a server-side user search.
     *
     * The active flag prevents an older request from updating
     * the page after a newer request has started.
     */
    useEffect(() => {
        let active = true;

        const loadUsers = async () => {
            setLoading(true);
            setError(null);

            const filters: UserSearchFilters = {
                search: searchTerm || undefined,
                role: role || undefined,
                company_id: companyId.trim() || undefined,
            };

            try {
                const response = await userService.searchUsers({
                    page,
                    pageSize,
                    filters,
                });

                if (!active) {
                    return;
                }

                setUsers(response.users);
                setPagination(response.pagination);
            } catch (err) {
                if (!active) {
                    return;
                }

                console.error('Failed to retrieve users:', err);

                setUsers([]);
                setPagination(null);
                setError(
                    'Unable to retrieve users. Please try again.'
                );
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadUsers();

        return () => {
            active = false;
        };
    }, [page, pageSize, searchTerm, role, companyId, reloadKey]);

    /**
     * SearchInput calls onSearch after its configured debounce.
     */
    const handleSearch = useCallback((value: string) => {
        setPage(1);
        setSearchTerm(value.trim());
    }, []);

    /**
     * Updates the role filter and resets pagination.
     */
    const handleRoleChange = (
        event: React.ChangeEvent<HTMLSelectElement>
    ) => {
        setRole(event.target.value);
        setPage(1);
    };

    /**
     * Updates the company ID filter and resets pagination.
     */
    const handleCompanyIdChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        setCompanyId(event.target.value);
        setPage(1);
    };

    /**
     * Clears all search and filter values.
     */
    const clearFilters = () => {
        setSearchValue('');
        setSearchTerm('');
        setRole('');
        setCompanyId('');
        setPage(1);
    };

    /**
     * Retries the current user search.
     */
    const handleRetry = () => {
        setReloadKey((current) => current + 1);
    };

    /**
     * Navigates to the selected user's summary page.
     */
    const handleRowClick = (user: User) => {
        navigate(`/users/summary/${user.user_id}`);
    };

    /**
     * Navigates to the create user page.
     */
    const handleCreateUser = () => {
        navigate('/users/create');
    };

    /**
     * Updates the current page.
     */
    const handlePageChange = (nextPage: number) => {
        setPage(nextPage);
    };

    /**
     * Updates the page size and returns to page one.
     */
    const handlePageSizeChange = (nextPageSize: number) => {
        setPageSize(nextPageSize);
        setPage(1);
    };

    const activeFilterCount = [
        searchTerm,
        role,
        companyId.trim(),
    ].filter(Boolean).length;

    const columns: DataTableColumn<User>[] = [
        {
            key: 'name',
            header: 'Name',
            width: '20%',
            render: (user) =>
                `${user.first_name} ${user.last_name}`,
        },
        {
            key: 'username',
            header: 'Username',
            width: '15%',
            render: (user) => user.username || '—',
        },
        {
            key: 'company_id',
            header: 'Company ID',
            width: '15%',
            render: (user) => user.company_id || '—',
        },
        {
            key: 'email',
            header: 'Email',
            width: '25%',
            render: (user) => user.email || '—',
        },
        {
            key: 'roles',
            header: 'Roles',
            width: '15%',
            render: (user) =>
                user.roles?.length
                    ? user.roles.join(', ')
                    : '—',
        },
        {
            key: 'created',
            header: 'Created',
            width: '10%',
            render: (user) => formatDate(user.created),
        },
    ];

    return (
        <div className="poms-user-management">
            <PageHeader
                title="User Management"
                description="Search, view, and manage system users."
                actions={
                    <button
                        type="button"
                        className="poms-user-management__create-button"
                        onClick={handleCreateUser}
                    >
                        <span aria-hidden="true">+</span>
                        Create User
                    </button>
                }
            />

            <section className="poms-user-management__filters">
                <FilterBar
                    search={
                        <SearchInput
                            id="user-search"
                            label="Search Users"
                            value={searchValue}
                            onChange={setSearchValue}
                            onSearch={handleSearch}
                            debounceMs={400}
                            placeholder="Search name, username, or email..."
                            showClearButton
                            fullWidth
                        />
                    }
                    activeFilterCount={activeFilterCount}
                    onClearFilters={clearFilters}
                    clearFiltersLabel="Clear filters"
                >
                    <div className="poms-user-management__filter">
                        <label
                            htmlFor="user-role-filter"
                            className="poms-user-management__filter-label"
                        >
                            Role
                        </label>

                        <select
                            id="user-role-filter"
                            className="poms-user-management__filter-control"
                            value={role}
                            onChange={handleRoleChange}
                        >
                            {ROLE_OPTIONS.map((option) => (
                                <option
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="poms-user-management__filter">
                        <label
                            htmlFor="user-company-filter"
                            className="poms-user-management__filter-label"
                        >
                            Company ID
                        </label>

                        <input
                            id="user-company-filter"
                            type="text"
                            className="poms-user-management__filter-control"
                            value={companyId}
                            onChange={handleCompanyIdChange}
                            placeholder="Company ID"
                        />
                    </div>
                </FilterBar>
            </section>

            <section className="poms-user-management__results">
                <div className="poms-user-management__results-header">
                    <div>
                        <h2 className="poms-user-management__results-title">
                            Users
                        </h2>

                        <p className="poms-user-management__results-description">
                            {pagination
                                ? `${pagination.totalRecords} users found`
                                : 'View and manage registered users'}
                        </p>
                    </div>
                </div>

                <div className="poms-user-management__table-container">
                    <DataTable<User>
                        columns={columns}
                        data={users}
                        rowKey="user_id"
                        loading={loading}
                        error={Boolean(error)}
                        errorMessage={error || undefined}
                        onRetry={handleRetry}
                        emptyMessage="No users found matching your search."
                        onRowClick={handleRowClick}
                        className="poms-user-management__table"
                    />
                </div>

                {!loading && !error && users.length > 0 && (
                    <div className="poms-user-management__pagination">
                        <Pagination
                            page={page}
                            pageSize={pageSize}
                            totalItems={pagination?.totalRecords ?? 0}
                            onPageChange={handlePageChange}
                            onPageSizeChange={handlePageSizeChange}
                            pageSizeOptions={PAGE_SIZE_OPTIONS}
                            showPageSize
                        />
                    </div>
                )}
            </section>
        </div>
    );
};

export default UserManagementPage;
