
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import {
    DataTable,
    Pagination,
    StatusBadge
} from '../../components/common';

import { PageHeader } from '../../components/layout';
import UserSummaryCard from '../../components/users/UserSummaryCard';

import { User } from '../../models/user.model';
import { VehicleResponse } from '../../models/vehicle.model';
import { CitationResponse } from '../../models/citation.model';

import userService from '../../services/user.service';
import vehicleService from '../../services/vehicle.service';
import citationService from '../../services/citation.service';

import './UserSummaryPage.css';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

type BadgeVariant =
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'neutral';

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

const getAppealBadgeStatus = (status: string): BadgeVariant => {
    const normalized = status.toLowerCase();

    if (normalized.includes('approved')) return 'success';
    if (normalized.includes('denied')) return 'danger';
    if (normalized.includes('pending')) return 'warning';
    if (normalized === 'no appeal') return 'info';

    return 'neutral';
};

const getCitationBadgeStatus = (status: string): BadgeVariant => {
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
    const { userId } = useParams<{ userId: string }>();

    const isViewingOwnAccount = !userId;

    const selectedUserId = userId ? Number(userId) : null;

    const isValidUserId =
        selectedUserId !== null &&
        Number.isInteger(selectedUserId) &&
        selectedUserId > 0;

    // =============================
    // ACCOUNT STATE
    // =============================

    const [user, setUser] = useState<User | null>(null);
    const [userLoading, setUserLoading] = useState(true);
    const [userError, setUserError] = useState<string | null>(null);

    // =============================
    // VEHICLE STATE
    // =============================

    const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
    const [vehiclesLoading, setVehiclesLoading] = useState(true);
    const [vehiclesError, setVehiclesError] = useState<string | null>(null);

    const [vehiclePage, setVehiclePage] = useState(1);
    const [vehiclePageSize, setVehiclePageSize] = useState(10);

    // =============================
    // CITATION STATE
    // =============================

    const [citations, setCitations] = useState<CitationResponse[]>([]);
    const [citationsLoading, setCitationsLoading] = useState(true);
    const [citationsError, setCitationsError] = useState<string | null>(null);

    const [citationPage, setCitationPage] = useState(1);
    const [citationPageSize, setCitationPageSize] = useState(10);

    // =============================
    // LOAD ACCOUNT
    // =============================

    useEffect(() => {
        let active = true;

        const loadUser = async () => {
            setUser(null);
            setUserLoading(true);
            setUserError(null);

            if (!isViewingOwnAccount && !isValidUserId) {
                setUserError('The requested account ID is invalid.');
                setUserLoading(false);
                return;
            }

            try {
                const result = isViewingOwnAccount
                    ? await userService.getCurrentUser()
                    : await userService.getUserById(selectedUserId!);

                if (active) {
                    setUser(result);
                }
            } catch {
                if (active) {
                    setUserError(
                        'Unable to load this account. It may not exist or you may not have permission to view it.'
                    );
                }
            } finally {
                if (active) {
                    setUserLoading(false);
                }
            }
        };

        void loadUser();

        return () => {
            active = false;
        };
    }, [isViewingOwnAccount, isValidUserId, selectedUserId]);

    // =============================
    // LOAD VEHICLES AND CITATIONS
    // =============================

    useEffect(() => {
        let active = true;

        // Do not load associated records until the correct account is loaded.
        if (!user || (!isViewingOwnAccount && user.user_id !== selectedUserId)) {
            setVehicles([]);
            setCitations([]);
            setVehiclesLoading(true);
            setCitationsLoading(true);
            return;
        }

        const loadAccountData = async () => {
            setVehiclesLoading(true);
            setVehiclesError(null);
            setVehicles([]);

            setCitationsLoading(true);
            setCitationsError(null);
            setCitations([]);

            setVehiclePage(1);
            setCitationPage(1);

            const vehicleRequest = isViewingOwnAccount
                ? vehicleService.getMyVehicles()
                : vehicleService.getVehiclesByUserId(user.user_id);

            const citationRequest = isViewingOwnAccount
                ? citationService.getMyCitations()
                : citationService.getCitationsByUserId(user.user_id);

            const [vehicleResult, citationResult] = await Promise.allSettled([
                vehicleRequest,
                citationRequest
            ]);

            if (!active) return;

            if (vehicleResult.status === 'fulfilled') {
                setVehicles(vehicleResult.value);
            } else {
                setVehiclesError(
                    'Unable to load vehicles for this account. Please try again.'
                );
            }

            setVehiclesLoading(false);

            if (citationResult.status === 'fulfilled') {
                setCitations(citationResult.value);
            } else {
                setCitationsError(
                    'Unable to load citations for this account. Please try again.'
                );
            }

            setCitationsLoading(false);
        };

        void loadAccountData();

        return () => {
            active = false;
        };
    }, [user, isViewingOwnAccount, selectedUserId]);

    // =============================
    // RETRY HANDLERS
    // =============================

    const retryVehicles = async () => {
        if (!user) return;

        setVehiclesLoading(true);
        setVehiclesError(null);

        try {
            const result = isViewingOwnAccount
                ? await vehicleService.getMyVehicles()
                : await vehicleService.getVehiclesByUserId(user.user_id);

            setVehicles(result);
            setVehiclePage(1);
        } catch {
            setVehiclesError(
                'Unable to load vehicles for this account. Please try again.'
            );
        } finally {
            setVehiclesLoading(false);
        }
    };

    const retryCitations = async () => {
        if (!user) return;

        setCitationsLoading(true);
        setCitationsError(null);

        try {
            const result = isViewingOwnAccount
                ? await citationService.getMyCitations()
                : await citationService.getCitationsByUserId(user.user_id);

            setCitations(result);
            setCitationPage(1);
        } catch {
            setCitationsError(
                'Unable to load citations for this account. Please try again.'
            );
        } finally {
            setCitationsLoading(false);
        }
    };

    // =============================
    // SORTING
    // =============================

    const sortedVehicles = useMemo(() => {
        return [...vehicles].sort((a, b) => {
            const dateA = a.created ? new Date(a.created).getTime() : 0;
            const dateB = b.created ? new Date(b.created).getTime() : 0;

            return dateB - dateA;
        });
    }, [vehicles]);

    const sortedCitations = useMemo(() => {
        return [...citations].sort((a, b) => {
            const dateA = a.created ? new Date(a.created).getTime() : 0;
            const dateB = b.created ? new Date(b.created).getTime() : 0;

            return dateB - dateA;
        });
    }, [citations]);

    // =============================
    // PAGINATION
    // =============================

    const paginatedVehicles = useMemo(() => {
        const startIndex = (vehiclePage - 1) * vehiclePageSize;

        return sortedVehicles.slice(
            startIndex,
            startIndex + vehiclePageSize
        );
    }, [sortedVehicles, vehiclePage, vehiclePageSize]);

    const paginatedCitations = useMemo(() => {
        const startIndex = (citationPage - 1) * citationPageSize;

        return sortedCitations.slice(
            startIndex,
            startIndex + citationPageSize
        );
    }, [sortedCitations, citationPage, citationPageSize]);

    // =============================
    // VEHICLE TABLE COLUMNS
    // =============================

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

    // =============================
    // CITATION TABLE COLUMNS
    // =============================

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

    // =============================
    // PAGE HEADER CONTENT
    // =============================

    const pageTitle = user
        ? isViewingOwnAccount
            ? 'My Account'
            : `${user.first_name} ${user.last_name}`.trim()
        : 'Account Summary';

    const pageDescription = isViewingOwnAccount
        ? 'View your account information, registered vehicles, and citations.'
        : 'View account information, registered vehicles, and citations for this user.';

    // =============================
    // RENDER
    // =============================

    return (
        <div className="poms-user-summary">
            <PageHeader
                title={pageTitle}
                description={pageDescription}
            />

            {/* Account loading/error */}
            {userLoading ? (
                <div className="poms-user-summary__account-loading">
                    Loading account information...
                </div>
            ) : userError ? (
                <div className="poms-user-summary__error" role="alert">
                    <p>{userError}</p>
                </div>
            ) : user ? (
                <>
                    {/* User account card */}
                    <UserSummaryCard user={user} />

                    {/* Overview counts */}
                    <div className="poms-user-summary__overview">
                        <div className="poms-user-summary__count">
                            <span className="poms-user-summary__count-value">
                                {vehiclesLoading ? '—' : vehicles.length}
                            </span>
                            <span className="poms-user-summary__count-label">
                                Registered Vehicles
                            </span>
                        </div>

                        <div className="poms-user-summary__count">
                            <span className="poms-user-summary__count-value">
                                {citationsLoading ? '—' : citations.length}
                            </span>
                            <span className="poms-user-summary__count-label">
                                Citations
                            </span>
                        </div>
                    </div>

                    {/* Vehicles */}
                    <section className="poms-user-summary__section">
                        <div className="poms-user-summary__section-header">
                            <div>
                                <h2>
                                    {isViewingOwnAccount
                                        ? 'My Vehicles'
                                        : 'Vehicles'}
                                </h2>
                                <p>
                                    Vehicles currently associated with this account.
                                </p>
                            </div>
                        </div>

                        {vehiclesError ? (
                            <div className="poms-user-summary__error" role="alert">
                                <p>{vehiclesError}</p>
                                <button
                                    type="button"
                                    className="poms-user-summary__retry"
                                    onClick={() => void retryVehicles()}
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
                                        emptyMessage="No vehicles are currently associated with this account."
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

                    {/* Citations */}
                    <section className="poms-user-summary__section">
                        <div className="poms-user-summary__section-header">
                            <div>
                                <h2>
                                    {isViewingOwnAccount
                                        ? 'My Citations'
                                        : 'Citations'}
                                </h2>
                                <p>
                                    Citations issued to vehicles associated with this account.
                                </p>
                            </div>
                        </div>

                        {citationsError ? (
                            <div className="poms-user-summary__error" role="alert">
                                <p>{citationsError}</p>
                                <button
                                    type="button"
                                    className="poms-user-summary__retry"
                                    onClick={() => void retryCitations()}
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
                                        emptyMessage="No citations are currently associated with this account."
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
                </>
            ) : null}
        </div>
    );
};

export default UserSummaryPage;
