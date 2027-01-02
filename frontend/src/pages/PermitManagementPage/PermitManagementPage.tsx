
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react';

import type { FormEvent } from 'react';

import {
    Button,
    DatePicker,
    FormField,
    Modal,
    Select,
} from '../../components/common';

import type { SelectOption } from '../../components/common/Select/Select.types';

import { PageHeader } from '../../components/layout';

import IssuePermitForm from '../../components/forms/IssuePermitForm';

import PermitSearch from '../../components/permits/PermitSearch/PermitSearch';
import type { PermitSearchFilters } from '../../components/permits/PermitSearch/PermitSearch';

import PermitDataTable from '../../components/permits/PermitDataTable/PermitDataTable';
import PermitSummary from '../../components/permits/PermitSummary/PermitSummary';

import type {
    PermitAssignment,
    PermitAssignmentPagination,
} from '../../models/permit-assignment.model';

import type { Lot } from '../../models/lot.model';

import { useAuth } from '../../contexts/AuthContext';

import permitAssignmentService from '../../services/permit-assignment.service';
import lotService from '../../services/lot.service';

import './PermitManagementPage.css';

const PAGE_SIZE = 10;

const INITIAL_PAGINATION: PermitAssignmentPagination = {
    page: 1,
    pageSize: PAGE_SIZE,
    totalRecords: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
};

const PERMIT_STATUS_OPTIONS: SelectOption[] = [
    { value: '1', label: 'Active' },
    { value: '2', label: 'Lost' },
    { value: '3', label: 'Revoked' },
    { value: '4', label: 'Expired' },
    { value: '5', label: 'Stolen' },
    { value: '6', label: 'Suspended' },
];

const formatDateForInput = (
    date: string | null | undefined
): string => {
    if (!date) {
        return '';
    }

    return date.slice(0, 10);
};

const PermitManagementPage = () => {
    const { user } = useAuth();

    const canEditPermits =
        user?.roles.some((role) =>
            ['ADMIN', 'SYSADMIN'].includes(role.toUpperCase())
        ) ?? false;

    const [issueModalOpen, setIssueModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [editing, setEditing] = useState(false);

    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [editError, setEditError] = useState('');

    const [permitAssignments, setPermitAssignments] = useState<
        PermitAssignment[]
    >([]);

    const [pagination, setPagination] =
        useState<PermitAssignmentPagination>(INITIAL_PAGINATION);

    const [searchFilters, setSearchFilters] = useState<PermitSearchFilters>({
        search: '',
    });

    const [selectedPermitId, setSelectedPermitId] = useState<number | null>(
        null
    );

    const [loading, setLoading] = useState(true);
    const [searchError, setSearchError] = useState('');

    const [lots, setLots] = useState<Lot[]>([]);
    const [lotsLoading, setLotsLoading] = useState(false);
    const [lotsError, setLotsError] = useState('');

    const [editLotId, setEditLotId] = useState('');
    const [editStatusCode, setEditStatusCode] = useState('');
    const [editExpirationDate, setEditExpirationDate] = useState('');

    const selectedPermit = permitAssignments.find(
        (permit) => permit.permit_id === selectedPermitId
    ) ?? null;

    const lotOptions: SelectOption[] = useMemo(
        () =>
            lots.map((lot) => ({
                value: String(lot.lot_id),
                label: `${lot.lot_code} - ${lot.lot_name}`,
            })),
        [lots]
    );

    // =============================
    //       LOAD PERMITS
    // =============================

    const loadPermitAssignments = useCallback(async () => {
        setLoading(true);
        setSearchError('');

        try {
            const response =
                await permitAssignmentService.searchPermitAssignments({
                    page: pagination.page,
                    pageSize: PAGE_SIZE,
                    search: searchFilters.search.trim() || undefined,
                    permit_status_code: searchFilters.permit_status_code,
                    lot_id: searchFilters.lot_id,
                });

            setPermitAssignments(response.permitAssignments);
            setPagination(response.pagination);
        } catch (error) {
            console.error('Failed to load permit assignments:', error);

            setPermitAssignments([]);
            setPagination({
                ...INITIAL_PAGINATION,
                page: pagination.page,
            });

            setSearchError(
                'Unable to load permit assignments. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    }, [pagination.page, searchFilters]);

    useEffect(() => {
        loadPermitAssignments();
    }, [loadPermitAssignments]);

    // =============================
    //         LOAD LOTS
    // =============================

    const loadLots = useCallback(async () => {
        setLotsLoading(true);
        setLotsError('');

        try {
            const result = await lotService.getAllLots();
            setLots(result);
        } catch (error) {
            console.error('Failed to load parking lots:', error);
            setLotsError('Unable to load parking lots.');
        } finally {
            setLotsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadLots();
    }, [loadLots]);

    // =============================
    //          SEARCH
    // =============================

    const handleSearch = (filters: PermitSearchFilters) => {
        setSelectedPermitId(null);

        setPagination((current) => ({
            ...current,
            page: 1,
        }));

        setSearchFilters(filters);
    };

    // =============================
    //        PAGINATION
    // =============================

    const handlePageChange = (page: number) => {
        setSelectedPermitId(null);

        setPagination((current) => ({
            ...current,
            page,
        }));
    };

    // =============================
    //        ROW SELECTION
    // =============================

    const handleRowClick = (permit: PermitAssignment) => {
        setSelectedPermitId((current) =>
            current === permit.permit_id ? null : permit.permit_id
        );

        setSuccessMessage('');
        setErrorMessage('');
    };

    const handleCloseSummary = () => {
        setSelectedPermitId(null);
    };

    // =============================
    //          ISSUE PERMIT
    // =============================

    const handleIssuePermit = async (
        values: {
            user_id: number;
            vehicle_id: number;
            lot_id: number;
            expiration_date?: string | null;
        }
    ) => {
        setSubmitting(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            await permitAssignmentService.issuePermitAssignment(values);

            setIssueModalOpen(false);
            setSelectedPermitId(null);

            setSuccessMessage('Permit issued successfully.');

            await loadPermitAssignments();
        } catch (error) {
            console.error('Failed to issue permit:', error);

            setErrorMessage(
                'Unable to issue the permit. Please review the information and try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    // =============================
    //          EDIT PERMIT
    // =============================

    const handleOpenEditModal = () => {
        if (!selectedPermit || !canEditPermits) {
            return;
        }

        setEditLotId(String(selectedPermit.lot_id));
        setEditStatusCode(String(selectedPermit.permit_status_code));
        setEditExpirationDate(
            formatDateForInput(selectedPermit.expiration_date)
        );

        setEditError('');
        setSuccessMessage('');
        setEditModalOpen(true);
    };

    const handleUpdatePermit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!selectedPermit || !canEditPermits) {
            return;
        }

        if (!editLotId || !editStatusCode) {
            setEditError('Please select a parking lot and permit status.');
            return;
        }

        setEditing(true);
        setEditError('');
        setSuccessMessage('');

        try {
            await permitAssignmentService.updatePermitAssignment(
                selectedPermit.permit_id,
                {
                    lot_id: Number(editLotId),
                    permit_status_code: Number(editStatusCode),
                    expiration_date: editExpirationDate
                        ? `${editExpirationDate} 00:00:00`
                        : null,
                }
            );

            setEditModalOpen(false);
            setSuccessMessage('Permit updated successfully.');

            await loadPermitAssignments();
        } catch (error) {
            console.error('Failed to update permit:', error);

            setEditError(
                'Unable to update the permit. Please review the information and try again.'
            );
        } finally {
            setEditing(false);
        }
    };

    // =============================
    //              RENDER
    // =============================

    return (
        <div className="poms-permit-management">
            <PageHeader
                title="Permit Management"
                description="Issue, search, and manage parking permits."
                actions={
                    <Button
                        type="button"
                        variant="primary"
                        onClick={() => {
                            setSuccessMessage('');
                            setErrorMessage('');
                            setIssueModalOpen(true);
                        }}
                    >
                        <span aria-hidden="true" className="poms-permit-management__button-icon">
                            +
                        </span>
                        Issue Permit
                    </Button>
                }
            />

            {successMessage && (
                <div
                    className="poms-permit-management__success"
                    role="status"
                >
                    {successMessage}
                </div>
            )}

            {errorMessage && (
                <div
                    className="poms-permit-management__error"
                    role="alert"
                >
                    {errorMessage}
                </div>
            )}

            {/* PERMIT ASSIGNMENT SEARCH */}

            <section className="poms-permit-management__search">
                <PermitSearch
                    onSearch={handleSearch}
                    loading={loading}
                />
            </section>

            {/* PERMIT ASSIGNMENT RESULTS */}

            <section className="poms-permit-management__content">
                <div className="poms-permit-management__results-header">
                    <div>
                        <h3>Permit Assignments</h3>

                        <p>
                            {pagination.totalRecords}{' '}
                            {pagination.totalRecords === 1
                                ? 'permit assignment'
                                : 'permit assignments'}{' '}
                            found
                        </p>
                    </div>
                </div>

                <PermitDataTable
                    data={permitAssignments}
                    pagination={pagination}
                    loading={loading}
                    error={searchError}
                    selectedPermitId={selectedPermitId}
                    onRowClick={handleRowClick}
                    onPageChange={handlePageChange}
                    onRetry={loadPermitAssignments}
                />
            </section>

            {/* SELECTED PERMIT SUMMARY */}

            {selectedPermit && (
                <section className="poms-permit-management__summary">
                    <PermitSummary
                        permit={selectedPermit}
                        canEdit={canEditPermits}
                        onEdit={handleOpenEditModal}
                        onClose={handleCloseSummary}
                    />
                </section>
            )}

            {/* ISSUE PERMIT MODAL */}

            <Modal
                isOpen={issueModalOpen}
                onClose={() => {
                    if (!submitting) {
                        setIssueModalOpen(false);
                    }
                }}
                title="Issue Parking Permit"
                description="Assign a parking permit to a registered vehicle."
                size="lg"
            >
                <IssuePermitForm
                    loading={submitting}
                    onSubmit={handleIssuePermit}
                    onCancel={() => {
                        if (!submitting) {
                            setIssueModalOpen(false);
                        }
                    }}
                />
            </Modal>

            {/* EDIT PERMIT MODAL */}

            <Modal
                isOpen={editModalOpen}
                onClose={() => {
                    if (!editing) {
                        setEditModalOpen(false);
                    }
                }}
                title="Edit Parking Permit"
                description="Update the parking lot, status, or expiration date for this permit."
                size="lg"
            >
                <form
                    className="poms-permit-management__edit-form"
                    onSubmit={handleUpdatePermit}
                >
                    {editError && (
                        <div
                            className="poms-permit-management__error"
                            role="alert"
                        >
                            {editError}
                        </div>
                    )}

                    {lotsError && (
                        <div
                            className="poms-permit-management__error"
                            role="alert"
                        >
                            {lotsError}
                        </div>
                    )}

                    <FormField
                        id="edit-permit-lot"
                        label="Parking Lot"
                        required
                    >
                        <Select
                            id="edit-permit-lot"
                            name="lot_id"
                            value={editLotId}
                            onChange={(event) =>
                                setEditLotId(event.target.value)
                            }
                            options={lotOptions}
                            placeholder={
                                lotsLoading
                                    ? 'Loading parking lots...'
                                    : 'Select a parking lot'
                            }
                            disabled={
                                editing ||
                                lotsLoading ||
                                lots.length === 0
                            }
                            required
                            fullWidth
                        />
                    </FormField>

                    <FormField
                        id="edit-permit-status"
                        label="Permit Status"
                        required
                    >
                        <Select
                            id="edit-permit-status"
                            name="permit_status_code"
                            value={editStatusCode}
                            onChange={(event) =>
                                setEditStatusCode(event.target.value)
                            }
                            options={PERMIT_STATUS_OPTIONS}
                            placeholder="Select a permit status"
                            disabled={editing}
                            required
                            fullWidth
                        />
                    </FormField>

                    <FormField
                        id="edit-permit-expiration"
                        label="Expiration Date"
                        description="The permit expires at midnight on the selected date. Leave blank for no expiration."
                    >
                        <DatePicker
                            id="edit-permit-expiration"
                            name="expiration_date"
                            value={editExpirationDate}
                            onChange={setEditExpirationDate}
                            size="md"
                            fullWidth
                            disabled={editing}
                        />
                    </FormField>

                    <div className="poms-permit-management__edit-actions">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditModalOpen(false)}
                            disabled={editing}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            variant="primary"
                            disabled={
                                editing ||
                                lotsLoading ||
                                lots.length === 0
                            }
                        >
                            {editing ? 'Saving Changes...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default PermitManagementPage;
