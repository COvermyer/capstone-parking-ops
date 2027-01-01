import React, {
    useCallback,
    useEffect,
    useState
} from 'react';

import {
    Button,
    DataTable,
    Input,
    Modal
} from '../../common';

import { DataTableColumn } from '../../common/DataTable/DataTable.types';

import { 
    VehicleResponse,
    VehiclePagination
 } from '../../../models/vehicle.model';

import vehicleService from '../../../services/vehicle.service';

import './VehicleSearchModal.css';

export interface VehicleSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (vehicle: VehicleResponse) => void;
}

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 300;

const VehicleSearchModal = ({
    isOpen,
    onClose,
    onSelect
}: VehicleSearchModalProps) => {
    const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
    const [pagination, setPagination] =
        useState<VehiclePagination | null>(null);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // =============================
    //          SEARCH DEBOUNCE
    // =============================

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, SEARCH_DEBOUNCE_MS);

        return () => window.clearTimeout(timeout);
    }, [search]);

    // =============================
    //          LOAD VEHICLES
    // =============================

    const loadVehicles = useCallback(async () => {
        if (!isOpen) return;

        setLoading(true);
        setError('');

        try {
            const result = await vehicleService.searchVehicles({
                page,
                pageSize: PAGE_SIZE,
                search: debouncedSearch || undefined
            });

            setVehicles(result.vehicles);
            setPagination(result.pagination);
        } catch (err) {
            console.error('Failed to search vehicles:', err);

            setVehicles([]);
            setPagination(null);
            setError(
                'Unable to load vehicles. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    }, [isOpen, page, debouncedSearch]);

    useEffect(() => {
        loadVehicles();
    }, [loadVehicles]);

    // =============================
    //          RESET ON OPEN
    // =============================

    useEffect(() => {
        if (isOpen) {
            setSearch('');
            setDebouncedSearch('');
            setPage(1);
            setError('');
        }
    }, [isOpen]);

    // =============================
    //          VEHICLE SELECTION
    // =============================

    const handleSelect = (vehicle: VehicleResponse) => {
        onSelect(vehicle);
        onClose();
    };

    // =============================
    //          TABLE COLUMNS
    // =============================

    const columns: DataTableColumn<VehicleResponse>[] = [
        {
            key: 'plate_number',
            header: 'License Plate',
            width: '150px',
            render: (vehicle) => (
                <strong>
                    {vehicle.state_abbreviation} / {vehicle.plate_number}
                </strong>
            )
        },
        {
            key: 'color',
            header: 'Color',
            width: '100px',
            render: (vehicle) => vehicle.color
        },
        {
            key: 'vehicle_id',
            header: 'Vehicle',
            render: (vehicle) => (
                <div className="poms-vehicle-search__vehicle">
                    <strong>
                        {vehicle.year} {vehicle.make}
                    </strong>

                    {vehicle.vin && (
                        <span>
                            VIN: {vehicle.vin}
                        </span>
                    )}
                </div>
            )
        },
        {
            key: 'first_name',
            header: 'Associated User',
            render: (vehicle) => (
                <div className="poms-vehicle-search__user">
                    {vehicle.first_name && vehicle.last_name ? (
                        <strong>
                            {vehicle.first_name} {vehicle.last_name}
                        </strong>
                    ) : (
                        <span className="poms-vehicle-search__unassigned">
                            No associated user
                        </span>
                    )}
                </div>
            )
        }
    ];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Search Vehicles"
            description="Search for and select the vehicle associated with this citation."
            size="xl"
            footer={
                <>
                    <div className="poms-vehicle-search__pagination-info">
                        {pagination && (
                            <>
                                Page {pagination.page} of{' '}
                                {Math.max(pagination.totalPages, 1)}
                                {' · '}
                                {pagination.totalRecords} vehicles
                            </>
                        )}
                    </div>

                    <div className="poms-vehicle-search__pagination">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={
                                loading ||
                                !pagination ||
                                !pagination.hasPreviousPage
                            }
                            onClick={() =>
                                setPage((current) => current - 1)
                            }
                        >
                            Previous
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={
                                loading ||
                                !pagination ||
                                !pagination.hasNextPage
                            }
                            onClick={() =>
                                setPage((current) => current + 1)
                            }
                        >
                            Next
                        </Button>
                    </div>

                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                </>
            }
        >
            <div className="poms-vehicle-search">
                <div className="poms-vehicle-search__controls">
                    <Input
                        type="search"
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search by plate, VIN, year, make, color, or state..."
                        fullWidth
                    />
                </div>

                {error && (
                    <div className="poms-vehicle-search__error">
                        {error}
                    </div>
                )}

                <DataTable<VehicleResponse>
                    columns={columns}
                    data={vehicles}
                    rowKey="vehicle_id"
                    loading={loading}
                    emptyMessage="No vehicles found."
                    onRowClick={handleSelect}
                />
            </div>
        </Modal>
    );
};

export default VehicleSearchModal;