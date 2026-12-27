
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
    DataTable,
    Pagination,
    StatusBadge
} from '../../components/common';

import { PageHeader } from '../../components/layout';

import { VehicleResponse } from '../../models/vehicle.model';
import { CitationResponse } from '../../models/citation.model';

import vehicleService from '../../services/vehicle.service';
import citationService from '../../services/citation.service';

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

const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: 'USD'
    }).format(value);
};

const getAppealBadgeStatus = (
    status: string
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' => {
    const normalized = status.toLowerCase();

    if (normalized.includes('approved')) return 'success';
    if (normalized.includes('denied')) return 'danger';
    if (normalized.includes('pending')) return 'warning';
    if (normalized === 'no appeal') return 'info';

    return 'neutral';
};

const getCitationBadgeStatus = (
    status: string
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' => {
    const normalized = status.toLowerCase();

    if (normalized === 'paid') return 'success';
    if (normalized === 'unpaid') return 'warning';
    if (normalized === 'void') return 'neutral';
    if (normalized === 'dismissed') return 'neutral';
    if (normalized === 'open') return 'danger';
    if (normalized === 'closed') return 'success';

    return 'neutral';
};

const UserSummaryPage = () => {
    // Vehicle state
    const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
    const [vehiclesLoading, setVehiclesLoading] = useState(true);
    const [vehiclesError, setVehiclesError] = useState<string | null>(null);

    const [vehiclePage, setVehiclePage] = useState(1);
    const [vehiclePageSize, setVehiclePageSize] = useState(10);

    // Citation state
    const [citations, setCitations] = useState<CitationResponse[]>([]);
    const [citationsLoading, setCitationsLoading] = useState(true);
    const [citationsError, setCitationsError] = useState<string | null>(null);

    const [citationPage, setCitationPage] = useState(1);
    const [citationPageSize, setCitationPageSize] = useState(10);

    // Load vehicles
    const loadVehicles = useCallback(async () => {
        setVehiclesLoading(true);
        setVehiclesError(null);

        try {
            const result = await vehicleService.getMyVehicles();

            setVehicles(result);
            setVehiclePage(1);
        } catch {
            setVehiclesError(
                'Unable to load your vehicles. Please try again.'
            );
        } finally {
            setVehiclesLoading(false);
        }
    }, []);

    // Load citations
    const loadCitations = useCallback(async () => {
        setCitationsLoading(true);
        setCitationsError(null);

        try {
            const result = await citationService.getMyCitations();

            setCitations(result);
            setCitationPage(1);
        } catch {
            setCitationsError(
                'Unable to load your citations. Please try again.'
            );
        } finally {
            setCitationsLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadVehicles();
        void loadCitations();
    }, [loadVehicles, loadCitations]);

    // Sort vehicles newest first.
    const sortedVehicles = useMemo(() => {
        return [...vehicles].sort((a, b) => {
            const dateA = a.created ? new Date(a.created).getTime() : 0;
            const dateB = b.created ? new Date(b.created).getTime() : 0;

            return dateB - dateA;
        });
    }, [vehicles]);

    // Sort citations newest first.
    const sortedCitations = useMemo(() => {
        return [...citations].sort((a, b) => {
            const dateA = a.created ? new Date(a.created).getTime() : 0;
            const dateB = b.created ? new Date(b.created).getTime() : 0;

            return dateB - dateA;
        });
    }, [citations]);

    // Paginate vehicles.
    const paginatedVehicles = useMemo(() => {
        const startIndex = (vehiclePage - 1) * vehiclePageSize;

        return sortedVehicles.slice(
            startIndex,
            startIndex + vehiclePageSize
        );
    }, [sortedVehicles, vehiclePage, vehiclePageSize]);

    // Paginate citations.
    const paginatedCitations = useMemo(() => {
        const startIndex = (citationPage - 1) * citationPageSize;

        return sortedCitations.slice(
            startIndex,
            startIndex + citationPageSize
        );
    }, [sortedCitations, citationPage, citationPageSize]);

    // Vehicle table columns.
    const vehicleColumns = [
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

    // Citation table columns.
    const citationColumns = [
        {
            key: 'created',
            header: 'Created Date',
            sortable: false,
            render: (citation: CitationResponse) => formatDate(citation.created)
        },
        {
            key: 'barcode',
            header: 'Barcode',
            sortable: false,
            render: (citation: CitationResponse) => (
                <span className="poms-citation-table__barcode">
                    {citation.barcode}
                </span>
            )
        },
        {
            key: 'offenses',
            header: 'Offenses',
            sortable: false,
            render: (citation: CitationResponse) => (
                <div className="poms-citation-table__offenses">
                    {citation.offenses.length > 0
                        ? citation.offenses
                            .map((offense) => offense.offense_name)
                            .join(', ')
                        : '—'}
                </div>
            )
        },
        {
            key: 'total_charge',
            header: 'Total Charge',
            sortable: false,
            align: 'right' as const,
            render: (citation: CitationResponse) => (
                <span className="poms-citation-table__charge">
                    {formatCurrency(citation.total_charge)}
                </span>
            )
        },
        {
            key: 'appeal_status',
            header: 'Appeal Status',
            sortable: false,
            render: (citation: CitationResponse) => (
                <StatusBadge
                    variant={getAppealBadgeStatus(citation.appeal_status)}
                    label={citation.appeal_status}
                />
            )
        },
        {
            key: 'citation_status',
            header: 'Citation Status',
            sortable: false,
            render: (citation: CitationResponse) => (
                <StatusBadge
                    variant={getCitationBadgeStatus(citation.citation_status)}
                    label={citation.citation_status}
                />
            )
        }
    ];

    return (
        <div className="poms-user-summary">
            <PageHeader
                title="Account Summary"
                description="View your registered vehicles, citations, and permits."
            />

            {/* Overview counts */}
            <div className="poms-user-summary__overview">
                <div className="poms-user-summary__count">
                    <span className="poms-user-summary__count-value">
                        {vehicles.length}
                    </span>
                    <span className="poms-user-summary__count-label">
                        Registered Vehicles
                    </span>
                </div>

                <div className="poms-user-summary__count">
                    <span className="poms-user-summary__count-value">
                        {citations.length}
                    </span>
                    <span className="poms-user-summary__count-label">
                        Citations
                    </span>
                </div>

                <div className="poms-user-summary__count">
                    <span className="poms-user-summary__count-value">
                        —
                    </span>
                    <span className="poms-user-summary__count-label">
                        Active Permits
                    </span>
                </div>
            </div>

            {/* Vehicles */}
            <section className="poms-user-summary__section">
                <div className="poms-user-summary__section-header">
                    <div>
                        <h2>My Vehicles</h2>
                        <p>
                            Vehicles currently associated with your account.
                        </p>
                    </div>
                </div>

                {vehiclesError ? (
                    <div className="poms-user-summary__error" role="alert">
                        <p>{vehiclesError}</p>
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
                                columns={vehicleColumns}
                                data={paginatedVehicles}
                                rowKey="vehicle_id"
                                loading={vehiclesLoading}
                                emptyMessage="No vehicles are currently associated with your account."
                                className="poms-vehicle-table"
                            />
                        </div>

                        {!vehiclesLoading && vehicles.length > 0 && (
                            <div className="poms-user-summary__pagination">
                                <Pagination
                                    page={vehiclePage}
                                    pageSize={vehiclePageSize}
                                    totalItems={vehicles.length}
                                    onPageChange={setVehiclePage}
                                    onPageSizeChange={(newPageSize) => {
                                        setVehiclePageSize(newPageSize);
                                        setVehiclePage(1);
                                    }}
                                    pageSizeOptions={PAGE_SIZE_OPTIONS}
                                    showPageSize
                                />
                            </div>
                        )}
                    </>
                )}
            </section>

            {/* Citations and permits */}
            <div className="poms-user-summary__columns">

                {/* Citations */}
                <section className="poms-user-summary__section">
                    <div className="poms-user-summary__section-header">
                        <div>
                            <h2>My Citations</h2>
                            <p>
                                Citations issued to vehicles associated with your account.
                            </p>
                        </div>
                    </div>

                    {citationsError ? (
                        <div className="poms-user-summary__error" role="alert">
                            <p>{citationsError}</p>
                            <button
                                type="button"
                                className="poms-user-summary__retry"
                                onClick={() => void loadCitations()}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="poms-user-summary__table">
                                <DataTable<CitationResponse>
                                    columns={citationColumns}
                                    data={paginatedCitations}
                                    rowKey="citation_id"
                                    loading={citationsLoading}
                                    emptyMessage="No citations are currently associated with your account."
                                    className="poms-citation-table"
                                />
                            </div>

                            {!citationsLoading && citations.length > 0 && (
                                <div className="poms-user-summary__pagination">
                                    <Pagination
                                        page={citationPage}
                                        pageSize={citationPageSize}
                                        totalItems={citations.length}
                                        onPageChange={setCitationPage}
                                        onPageSizeChange={(newPageSize) => {
                                            setCitationPageSize(newPageSize);
                                            setCitationPage(1);
                                        }}
                                        pageSizeOptions={PAGE_SIZE_OPTIONS}
                                        showPageSize
                                    />
                                </div>
                            )}
                        </>
                    )}
                </section>

                {/* Permits placeholder */}
                <section className="poms-user-summary__section">
                    <div className="poms-user-summary__section-header">
                        <div>
                            <h2>My Permits</h2>
                            <p>
                                Permits associated with your account.
                            </p>
                        </div>
                    </div>

                    <div className="poms-user-summary__placeholder">
                        <p>Permit information will appear here.</p>
                    </div>
                </section>

            </div>
        </div>
    );
};

export default UserSummaryPage;
