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
import { PermitRequest } from '../../models/permit-request.model';
import { PermitAssignment } from '../../models/permit-assignment.model';

import userService from '../../services/user.service';
import vehicleService from '../../services/vehicle.service';
import citationService from '../../services/citation.service';
import permitRequestService from '../../services/permit-request.service';
import permitAssignmentService from '../../services/permit-assignment.service';

import './UserSummaryPage.css';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

type BadgeVariant =
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'neutral';

const formatDate = (value?: string | null): string => {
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

const getPermitRequestStatus = (request: PermitRequest): string => {
    return request.status_message ||
        `Status ${request.permit_request_status_code}`;
};

const getPermitAssignmentStatus = (
    assignment: PermitAssignment
): string => {
    return assignment.status_message ||
        `Status ${assignment.permit_status_code}`;
};

const getPermitRequestBadgeStatus = (status: string): BadgeVariant => {
    switch (status.toLowerCase()) {
        case 'pending':
            return 'warning';
        case 'accepted':
            return 'success';
        case 'denied':
            return 'danger';
        case 'withdrawn':
            return 'neutral';
        default:
            return 'neutral';
    }
};

const getPermitAssignmentBadgeStatus = (status: string): BadgeVariant => {
    switch (status.toLowerCase()) {
        case 'active':
            return 'success';
        case 'expired':
            return 'neutral';
        case 'revoked':
        case 'lost':
        case 'stolen':
            return 'danger';
        case 'suspended':
            return 'warning';
        default:
            return 'neutral';
    }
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
    // PERMIT REQUEST STATE
    // =============================

    const [permitRequests, setPermitRequests] = useState<PermitRequest[]>([]);
    const [permitRequestsLoading, setPermitRequestsLoading] = useState(true);
    const [permitRequestsError, setPermitRequestsError] = useState<string | null>(null);

    const [permitRequestPage, setPermitRequestPage] = useState(1);
    const [permitRequestPageSize, setPermitRequestPageSize] = useState(10);

    // =============================
    // PERMIT ASSIGNMENT STATE
    // =============================

    const [permitAssignments, setPermitAssignments] = useState<PermitAssignment[]>([]);
    const [permitAssignmentsLoading, setPermitAssignmentsLoading] = useState(true);
    const [permitAssignmentsError, setPermitAssignmentsError] = useState<string | null>(null);

    const [permitAssignmentPage, setPermitAssignmentPage] = useState(1);
    const [permitAssignmentPageSize, setPermitAssignmentPageSize] = useState(10);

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
    // LOAD ACCOUNT DATA
    // =============================

    useEffect(() => {
        let active = true;

        if (!user || (!isViewingOwnAccount && user.user_id !== selectedUserId)) {
            setVehicles([]);
            setCitations([]);
            setPermitRequests([]);
            setPermitAssignments([]);

            setVehiclesLoading(true);
            setCitationsLoading(true);
            setPermitRequestsLoading(true);
            setPermitAssignmentsLoading(true);

            return;
        }

        const loadAccountData = async () => {
            setVehiclesLoading(true);
            setVehiclesError(null);
            setVehicles([]);

            setCitationsLoading(true);
            setCitationsError(null);
            setCitations([]);

            setPermitRequestsLoading(true);
            setPermitRequestsError(null);
            setPermitRequests([]);

            setPermitAssignmentsLoading(true);
            setPermitAssignmentsError(null);
            setPermitAssignments([]);

            setVehiclePage(1);
            setCitationPage(1);
            setPermitRequestPage(1);
            setPermitAssignmentPage(1);

            const vehicleRequest = isViewingOwnAccount
                ? vehicleService.getMyVehicles()
                : vehicleService.getVehiclesByUserId(user.user_id);

            const citationRequest = isViewingOwnAccount
                ? citationService.getMyCitations()
                : citationService.getCitationsByUserId(user.user_id);

            const permitRequestRequest = isViewingOwnAccount
                ? permitRequestService.getMyPermitRequests()
                : permitRequestService.getPermitRequestsByUserId(user.user_id);

            const permitAssignmentRequest = isViewingOwnAccount
                ? permitAssignmentService.getMyPermitAssignments()
                : permitAssignmentService.getPermitAssignmentsByUserId(user.user_id);

            const results = await Promise.allSettled([
                vehicleRequest,
                citationRequest,
                permitRequestRequest,
                permitAssignmentRequest
            ]);

            if (!active) return;

            const [
                vehicleResult,
                citationResult,
                permitRequestResult,
                permitAssignmentResult
            ] = results;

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

            if (permitRequestResult.status === 'fulfilled') {
                setPermitRequests(permitRequestResult.value);
            } else {
                setPermitRequestsError(
                    'Unable to load permit requests for this account. Please try again.'
                );
            }
            setPermitRequestsLoading(false);

            if (permitAssignmentResult.status === 'fulfilled') {
                setPermitAssignments(permitAssignmentResult.value);
            } else {
                setPermitAssignmentsError(
                    'Unable to load permit assignments for this account. Please try again.'
                );
            }
            setPermitAssignmentsLoading(false);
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

    const retryPermitRequests = async () => {
        if (!user) return;

        setPermitRequestsLoading(true);
        setPermitRequestsError(null);

        try {
            const result = isViewingOwnAccount
                ? await permitRequestService.getMyPermitRequests()
                : await permitRequestService.getPermitRequestsByUserId(user.user_id);

            setPermitRequests(result);
            setPermitRequestPage(1);
        } catch {
            setPermitRequestsError(
                'Unable to load permit requests for this account. Please try again.'
            );
        } finally {
            setPermitRequestsLoading(false);
        }
    };

    const retryPermitAssignments = async () => {
        if (!user) return;

        setPermitAssignmentsLoading(true);
        setPermitAssignmentsError(null);

        try {
            const result = isViewingOwnAccount
                ? await permitAssignmentService.getMyPermitAssignments()
                : await permitAssignmentService.getPermitAssignmentsByUserId(user.user_id);

            setPermitAssignments(result);
            setPermitAssignmentPage(1);
        } catch {
            setPermitAssignmentsError(
                'Unable to load permit assignments for this account. Please try again.'
            );
        } finally {
            setPermitAssignmentsLoading(false);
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

    const sortedPermitRequests = useMemo(() => {
        return [...permitRequests].sort((a, b) => {
            const dateA = a.request_date
                ? new Date(a.request_date).getTime()
                : 0;
            const dateB = b.request_date
                ? new Date(b.request_date).getTime()
                : 0;

            return dateB - dateA;
        });
    }, [permitRequests]);

    const sortedPermitAssignments = useMemo(() => {
        return [...permitAssignments].sort((a, b) => {
            const dateA = a.created ? new Date(a.created).getTime() : 0;
            const dateB = b.created ? new Date(b.created).getTime() : 0;

            return dateB - dateA;
        });
    }, [permitAssignments]);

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

    const paginatedPermitRequests = useMemo(() => {
        const startIndex = (permitRequestPage - 1) * permitRequestPageSize;

        return sortedPermitRequests.slice(
            startIndex,
            startIndex + permitRequestPageSize
        );
    }, [sortedPermitRequests, permitRequestPage, permitRequestPageSize]);

    const paginatedPermitAssignments = useMemo(() => {
        const startIndex = (permitAssignmentPage - 1) * permitAssignmentPageSize;

        return sortedPermitAssignments.slice(
            startIndex,
            startIndex + permitAssignmentPageSize
        );
    }, [
        sortedPermitAssignments,
        permitAssignmentPage,
        permitAssignmentPageSize
    ]);

    const activePermitCount = permitAssignments.filter(
        (assignment) =>
            getPermitAssignmentStatus(assignment).toLowerCase() === 'active'
    ).length;

    // =============================
    // VEHICLE TABLE COLUMNS
    // =============================

    const vehicleColumns = [
        {
            key: 'state_abbreviation',
            header: 'State',
            sortable: false,
            render: (vehicle: VehicleResponse) =>
                vehicle.state_abbreviation
        },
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
            key: 'color',
            header: 'Color',
            sortable: false,
            render: (vehicle: VehicleResponse) => vehicle.color
        },
        {
            key: 'year',
            header: 'Year',
            sortable: false
        },
        {
            key: 'make',
            header: 'Make',
            sortable: false,
            render: (vehicle: VehicleResponse) => vehicle.make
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
            render: (vehicle: VehicleResponse) =>
                formatDate(vehicle.created)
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
    // PERMIT ASSIGNMENT TABLE COLUMNS
    // =============================

    const permitAssignmentColumns = [
        {
            key: 'barcode',
            header: 'Permit Barcode',
            sortable: false,
            render: (assignment: PermitAssignment) => (
                <span className="poms-permit-table__barcode">
                    {assignment.barcode}
                </span>
            )
        },
        {
            key: 'vehicle_id',
            header: 'Vehicle ID',
            sortable: false
        },
        {
            key: 'lot_id',
            header: 'Lot ID',
            sortable: false
        },
        {
            key: 'created',
            header: 'Issued Date',
            sortable: false,
            render: (assignment: PermitAssignment) =>
                formatDate(assignment.created)
        },
        {
            key: 'expiration_date',
            header: 'Expiration Date',
            sortable: false,
            render: (assignment: PermitAssignment) =>
                formatDate(assignment.expiration_date)
        },
        {
            key: 'status',
            header: 'Status',
            sortable: false,
            render: (assignment: PermitAssignment) => {
                const status = getPermitAssignmentStatus(assignment);

                return (
                    <StatusBadge
                        label={status}
                        variant={getPermitAssignmentBadgeStatus(status)}
                    />
                );
            }
        }
    ];

    // =============================
    // PERMIT REQUEST TABLE COLUMNS
    // =============================

    const permitRequestColumns = [
        {
            key: 'request_id',
            header: 'Request ID',
            sortable: false
        },
        {
            key: 'vehicle_id',
            header: 'Vehicle ID',
            sortable: false
        },
        {
            key: 'lot_id',
            header: 'Lot ID',
            sortable: false
        },
        {
            key: 'request_date',
            header: 'Request Date',
            sortable: false,
            render: (request: PermitRequest) =>
                formatDate(request.request_date)
        },
        {
            key: 'status',
            header: 'Status',
            sortable: false,
            render: (request: PermitRequest) => {
                const status = getPermitRequestStatus(request);

                return (
                    <StatusBadge
                        label={status}
                        variant={getPermitRequestBadgeStatus(status)}
                    />
                );
            }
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
        ? 'View your account information, registered vehicles, citations, and parking permits.'
        : 'View account information, registered vehicles, citations, and parking permits for this user.';

    // =============================
    // RENDER
    // =============================

    return (
        <div className="poms-user-summary">
            <PageHeader
                title={pageTitle}
                description={pageDescription}
            />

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

                        <div className="poms-user-summary__count">
                            <span className="poms-user-summary__count-value">
                                {permitAssignmentsLoading ? '—' : activePermitCount}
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
                                <h2>
                                    {isViewingOwnAccount ? 'My Vehicles' : 'Vehicles'}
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
                                    {isViewingOwnAccount ? 'My Citations' : 'Citations'}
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

                    {/* Permits: side-by-side panels */}
                    <div className="poms-user-summary__permit-grid">

                        {/* Permit Assignments */}
                        <section className="poms-user-summary__section poms-user-summary__permit-panel">
                            <div className="poms-user-summary__section-header">
                                <div>
                                    <h2>
                                        {isViewingOwnAccount ? 'My Permits' : 'Permit Assignments'}
                                    </h2>
                                    <p>
                                        Permits issued to vehicles associated with this account.
                                    </p>
                                </div>
                            </div>

                            {permitAssignmentsError ? (
                                <div className="poms-user-summary__error" role="alert">
                                    <p>{permitAssignmentsError}</p>
                                    <button
                                        type="button"
                                        className="poms-user-summary__retry"
                                        onClick={() => void retryPermitAssignments()}
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="poms-user-summary__table poms-user-summary__permit-table">
                                        <DataTable<PermitAssignment>
                                            columns={permitAssignmentColumns}
                                            data={paginatedPermitAssignments}
                                            rowKey="permit_id"
                                            loading={permitAssignmentsLoading}
                                            emptyMessage="No permits are currently assigned to this account."
                                            className="poms-permit-assignment-table"
                                        />
                                    </div>

                                    {!permitAssignmentsLoading && permitAssignments.length > 0 && (
                                        <div className="poms-user-summary__pagination">
                                            <Pagination
                                                page={permitAssignmentPage}
                                                pageSize={permitAssignmentPageSize}
                                                totalItems={permitAssignments.length}
                                                onPageChange={setPermitAssignmentPage}
                                                onPageSizeChange={(newPageSize) => {
                                                    setPermitAssignmentPageSize(newPageSize);
                                                    setPermitAssignmentPage(1);
                                                }}
                                                pageSizeOptions={PAGE_SIZE_OPTIONS}
                                                showPageSize
                                            />
                                        </div>
                                    )}
                                </>
                            )}
                        </section>

                        {/* Permit Requests */}
                        <section className="poms-user-summary__section poms-user-summary__permit-panel">
                            <div className="poms-user-summary__section-header">
                                <div>
                                    <h2>
                                        {isViewingOwnAccount ? 'My Permit Requests' : 'Permit Requests'}
                                    </h2>
                                    <p>
                                        Permit applications and their current approval status.
                                    </p>
                                </div>
                            </div>

                            {permitRequestsError ? (
                                <div className="poms-user-summary__error" role="alert">
                                    <p>{permitRequestsError}</p>
                                    <button
                                        type="button"
                                        className="poms-user-summary__retry"
                                        onClick={() => void retryPermitRequests()}
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="poms-user-summary__table poms-user-summary__permit-table">
                                        <DataTable<PermitRequest>
                                            columns={permitRequestColumns}
                                            data={paginatedPermitRequests}
                                            rowKey="request_id"
                                            loading={permitRequestsLoading}
                                            emptyMessage="No permit requests are associated with this account."
                                            className="poms-permit-request-table"
                                        />
                                    </div>

                                    {!permitRequestsLoading && permitRequests.length > 0 && (
                                        <div className="poms-user-summary__pagination">
                                            <Pagination
                                                page={permitRequestPage}
                                                pageSize={permitRequestPageSize}
                                                totalItems={permitRequests.length}
                                                onPageChange={setPermitRequestPage}
                                                onPageSizeChange={(newPageSize) => {
                                                    setPermitRequestPageSize(newPageSize);
                                                    setPermitRequestPage(1);
                                                }}
                                                pageSizeOptions={PAGE_SIZE_OPTIONS}
                                                showPageSize
                                            />
                                        </div>
                                    )}
                                </>
                            )}
                        </section>

                    </div>
                </>
            ) : null}
        </div>
    );
};

export default UserSummaryPage;