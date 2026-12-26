
import { useCallback, useEffect, useMemo, useState } from 'react';

import { DataTable, Pagination } from '../../components/common';
import { PageHeader } from '../../components/layout';
import { VehicleResponse } from '../../models/vehicle.model';
import vehicleService from '../../services/vehicle.service';

import './UserSummaryPage.css';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const formatDate = (value?: string): string => {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

const UserSummaryPage = () => {
    const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const loadVehicles = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await vehicleService.getMyVehicles();
            setVehicles(result);
            setPage(1);
        } catch {
            setError('Unable to load your vehicles. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadVehicles();
    }, [loadVehicles]);

    // Always show the newest vehicles first.
    const sortedVehicles = useMemo(() => {
        return [...vehicles].sort((a, b) => {
            const dateA = a.created ? new Date(a.created).getTime() : 0;
            const dateB = b.created ? new Date(b.created).getTime() : 0;

            return dateB - dateA;
        });
    }, [vehicles]);

    // Only show the records belonging to the current page.
    const paginatedVehicles = useMemo(() => {
        const startIndex = (page - 1) * pageSize;

        return sortedVehicles.slice(startIndex, startIndex + pageSize);
    }, [sortedVehicles, page, pageSize]);

    const columns = [
        {
            key: 'plate_number',
            header: 'License Plate',
            sortable: false,
            render: (vehicle: VehicleResponse) => (
                <span className="poms-vehicle-table__plate">
                    {vehicle.plate_number}
                </span>
            )
        },
        {
            key: 'make',
            header: 'Make',
            sortable: false,
            render: (vehicle: VehicleResponse) => vehicle.make
        },
        {
            key: 'year',
            header: 'Year',
            sortable: false
        },
        {
            key: 'color',
            header: 'Color',
            sortable: false
        },
        {
            key: 'state',
            header: 'State',
            sortable: false
        },
        {
            key: 'vin',
            header: 'VIN',
            sortable: false,
            render: (vehicle: VehicleResponse) => vehicle.vin || '—'
        },
        {
            key: 'created',
            header: 'Date Added',
            sortable: false,
            render: (vehicle: VehicleResponse) => formatDate(vehicle.created)
        }
    ];

    return (
        <div className="poms-user-summary">
            <PageHeader
                title="My Vehicles"
                description="View and manage the vehicles associated with your account."
            />

            <div className="poms-user-summary__overview">
                <div className="poms-user-summary__count">
                    <span className="poms-user-summary__count-value">
                        {vehicles.length}
                    </span>
                    <span className="poms-user-summary__count-label">
                        Registered Vehicles
                    </span>
                </div>
            </div>

            {error ? (
                <div className="poms-user-summary__error" role="alert">
                    <p>{error}</p>
                    <button
                        type="button"
                        className="poms-user-summary__retry"
                        onClick={() => void loadVehicles()}
                    >
                        Try Again
                    </button>
                </div>
            ) : (
                <>
                    <div className="poms-user-summary__table">
                        <DataTable<VehicleResponse>
                            columns={columns}
                            data={paginatedVehicles}
                            rowKey="vehicle_id"
                            loading={isLoading}
                            emptyMessage="No vehicles are currently associated with your account."
                            className="poms-vehicle-table"
                        />
                    </div>

                    {!isLoading && vehicles.length > 0 && (
                        <div className="poms-user-summary__pagination">
                            <Pagination
                                page={page}
                                pageSize={pageSize}
                                totalItems={vehicles.length}
                                onPageChange={setPage}
                                onPageSizeChange={(newPageSize) => {
                                    setPageSize(newPageSize);
                                    setPage(1);
                                }}
                                pageSizeOptions={PAGE_SIZE_OPTIONS}
                                showPageSize
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default UserSummaryPage;
