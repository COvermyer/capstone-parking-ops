
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';

import {
    DataTable,
    DataTableColumn,
    FilterBar,
    Pagination,
    SearchInput,
} from '../../components/common';

import { PageHeader } from '../../components/layout';

import vehicleService from '../../services/vehicle.service';

import {
    VehicleResponse,
    VehiclePagination,
} from '../../models/vehicle.model';

import './VehicleManagementPage.css';

const DEFAULT_PAGE_SIZE = 10;

const VehicleManagementPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const isAdmin = Boolean(
        user?.roles?.some((role) =>
            ['ADMIN', 'SYSADMIN'].includes(role)
        )
    );

    const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
    const [pagination, setPagination] = useState<VehiclePagination | null>(null);

    const [searchValue, setSearchValue] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    /*
     * Load vehicles.
     *
     * ADMIN and SYSADMIN users use the paginated vehicle search endpoint.
     * Regular users retrieve only their own vehicles.
     */
    useEffect(() => {
        let active = true;

        const loadVehicles = async () => {
            setLoading(true);
            setError(null);

            try {
                if (isAdmin) {
                    const response = await vehicleService.searchVehicles({
                        page,
                        pageSize,
                        search: searchTerm || undefined,
                    });

                    if (!active) {
                        return;
                    }

                    setVehicles(response.vehicles);
                    setPagination(response.pagination);
                } else {
                    const response = await vehicleService.getMyVehicles();

                    if (!active) {
                        return;
                    }

                    setVehicles(response);
                    setPagination(null);
                }
            } catch (err) {
                if (!active) {
                    return;
                }

                console.error('Failed to load vehicles:', err);
                setError('Unable to load vehicles. Please try again.');
                setVehicles([]);
                setPagination(null);
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadVehicles();

        return () => {
            active = false;
        };
    }, [isAdmin, page, pageSize, searchTerm, reloadKey]);

    /*
     * Regular users receive their complete vehicle list from the API,
     * so filtering and pagination are handled locally.
     */
    const filteredVehicles = useMemo(() => {
        if (isAdmin) {
            return vehicles;
        }

        if (!searchTerm.trim()) {
            return vehicles;
        }

        const search = searchTerm.toLowerCase();

        return vehicles.filter((vehicle) => {
            const searchableValues = [
                vehicle.year,
                vehicle.make,
                vehicle.color,
                vehicle.state_abbreviation,
                vehicle.state_name,
                vehicle.plate_number,
                vehicle.vin,
            ];

            return searchableValues.some((value) =>
                String(value ?? '').toLowerCase().includes(search)
            );
        });
    }, [vehicles, searchTerm, isAdmin]);

    const displayedVehicles = useMemo(() => {
        if (isAdmin) {
            return filteredVehicles;
        }

        const startIndex = (page - 1) * pageSize;

        return filteredVehicles.slice(
            startIndex,
            startIndex + pageSize
        );
    }, [filteredVehicles, page, pageSize, isAdmin]);

    const totalItems = isAdmin
        ? pagination?.totalRecords ?? 0
        : filteredVehicles.length;

    const handleSearch = useCallback((value: string) => {
        setSearchValue(value);
        setSearchTerm(value);
        setPage(1);
    }, []);

    const handleClearFilters = useCallback(() => {
        setSearchValue('');
        setSearchTerm('');
        setPage(1);
    }, []);

    const handlePageChange = useCallback((nextPage: number) => {
        setPage(nextPage);
    }, []);

    const handlePageSizeChange = useCallback((nextPageSize: number) => {
        setPageSize(nextPageSize);
        setPage(1);
    }, []);

    const handleRowClick = useCallback((vehicle: VehicleResponse) => {
        navigate(`/vehicles/${vehicle.vehicle_id}/edit`);
    }, [navigate]);

    const handleCreateVehicle = useCallback(() => {
        navigate('/vehicles/create');
    }, [navigate]);

    const handleRetry = useCallback(() => {
        setReloadKey((current) => current + 1);
    }, []);

    const columns = useMemo<DataTableColumn<VehicleResponse>[]>(() => {
        const vehicleColumns: DataTableColumn<VehicleResponse>[] = [
            {
                key: 'year',
                header: 'Year',
                sortable: true,
                width: '90px',
            },
            {
                key: 'make',
                header: 'Make',
                sortable: true,
            },
            {
                key: 'color',
                header: 'Color',
                sortable: true,
            },
            {
                key: 'state_abbreviation',
                header: 'State',
                sortable: true,
                width: '100px',
                render: (vehicle) => vehicle.state_abbreviation,
            },
            {
                key: 'plate_number',
                header: 'Plate Number',
                sortable: true,
            },
            {
                key: 'vin',
                header: 'VIN',
                render: (vehicle) => vehicle.vin || 'N/A',
            },
        ];

        if (isAdmin) {
            vehicleColumns.push({
                key: 'owner',
                header: 'Registered Owner',
                render: (vehicle) => {
                    if (vehicle.user_id === null) {
                        return (
                            <span className="poms-vehicle-management__unassigned">
                                Unassigned
                            </span>
                        );
                    }

                    return [
                        vehicle.first_name,
                        vehicle.last_name,
                    ].filter(Boolean).join(' ') || 'Unknown User';
                },
            });
        }

        return vehicleColumns;
    }, [isAdmin]);

    return (
        <div className="poms-vehicle-management">
            <PageHeader
                title="Vehicle Management"
                description={
                    isAdmin
                        ? 'View and manage registered vehicles across the system.'
                        : 'View and manage your registered vehicles.'
                }
                actions={
                    <button
                        type="button"
                        className="poms-vehicle-management__create-button"
                        onClick={handleCreateVehicle}
                    >
                        Register Vehicle
                    </button>
                }
            />

            <section className="poms-vehicle-management__content">
                <FilterBar
                    search={
                        <SearchInput
                            value={searchValue}
                            onChange={setSearchValue}
                            onSearch={handleSearch}
                            debounceMs={400}
                            placeholder="Search by make, color, plate, VIN, or state..."
                            ariaLabel="Search vehicles"
                            showClearButton
                            fullWidth
                        />
                    }
                    activeFilterCount={searchTerm ? 1 : 0}
                    onClearFilters={handleClearFilters}
                    clearFiltersLabel="Clear search"
                />

                {error && (
                    <div className="poms-vehicle-management__error">
                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={handleRetry}
                            className="poms-vehicle-management__retry-button"
                        >
                            Retry
                        </button>
                    </div>
                )}

                <div className="poms-vehicle-management__results">
                    <DataTable<VehicleResponse>
                        columns={columns}
                        data={displayedVehicles}
                        rowKey="vehicle_id"
                        loading={loading}
                        error={Boolean(error)}
                        emptyMessage="No vehicles found."
                        onRowClick={handleRowClick}
                        className="poms-vehicle-management__table"
                    />
                </div>

                {!loading && !error && totalItems > 0 && (
                    <div className="poms-vehicle-management__pagination">
                        <Pagination
                            page={page}
                            pageSize={pageSize}
                            totalItems={totalItems}
                            onPageChange={handlePageChange}
                            onPageSizeChange={handlePageSizeChange}
                            pageSizeOptions={[10, 25, 50, 100]}
                            showPageSize
                        />
                    </div>
                )}
            </section>
        </div>
    );
};

export default VehicleManagementPage;
