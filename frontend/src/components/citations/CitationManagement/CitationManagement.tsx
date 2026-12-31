
import { useEffect, useState, FormEvent } from 'react';

import './CitationManagement.css';

import { useAuth } from '../../../contexts/AuthContext';

import citationService from '../../../services/citation.service';
import lookupService from '../../../services/lookup.service';

import {
    CreateCitationCommentRequest
} from '../../../models/citation-comment.model';

import {
    LookupRecord,
    CitationOffenseLookup
} from '../../../models/lookup.model';

import {
    Button,
    Checkbox,
    Select,
    TextArea
} from '../../common';

import { UpdateCitationRequest } from '../../../models/citation.model';


interface CitationManagementOffense {
    offense_id: number;
    offense_code_id: number;
    offense_code: string;
    offense_name: string;
    charge: number;
}


interface CitationManagementProps {
    citationId: number;
    citationStatusCode: number;
    offenses: CitationManagementOffense[];
    onCitationUpdated: () => Promise<void> | void;
}


const CitationManagement = ({
    citationId,
    citationStatusCode,
    offenses = [],
    onCitationUpdated
}: CitationManagementProps) => {

    const { user } = useAuth();

    const canManageCitations =
        user?.roles.some(role =>
            ['ADMIN', 'SYSADMIN'].includes(role)
        ) ?? false;

    const [isExpanded, setIsExpanded] = useState(false);


    // =============================
    //        COMMENT MANAGEMENT
    // =============================

    const [message, setMessage] = useState('');
    const [isPublic, setIsPublic] = useState(false);

    const [isSubmittingComment, setIsSubmittingComment] = useState(false);

    const [commentError, setCommentError] = useState<string | null>(null);
    const [commentSuccess, setCommentSuccess] = useState<string | null>(null);


    // =============================
    //         STATUS MANAGEMENT
    // =============================

    const [citationStatuses, setCitationStatuses] = useState<LookupRecord[]>([]);
    const [selectedStatus, setSelectedStatus] = useState('');

    const [isLoadingStatuses, setIsLoadingStatuses] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    const [statusError, setStatusError] = useState<string | null>(null);
    const [statusSuccess, setStatusSuccess] = useState<string | null>(null);


    // =============================
    //        OFFENSE MANAGEMENT
    // =============================

    const [availableOffenses, setAvailableOffenses] =
        useState<CitationOffenseLookup[]>([]);

    const [selectedOffenseCodeId, setSelectedOffenseCodeId] = useState('');

    const [isLoadingOffenses, setIsLoadingOffenses] = useState(false);
    const [isAddingOffense, setIsAddingOffense] = useState(false);
    const [removingOffenseId, setRemovingOffenseId] =
        useState<number | null>(null);

    const [offenseError, setOffenseError] = useState<string | null>(null);
    const [offenseSuccess, setOffenseSuccess] = useState<string | null>(null);


    // =============================
    //          HELPERS
    // =============================

    const getResponseMessage = (error: unknown): string | undefined => {
        return (
            error as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            }
        )?.response?.data?.message;
    };

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(Number(amount));
    };


    // =============================
    //       LOAD CITATION STATUSES
    // =============================

    useEffect(() => {
        if (!canManageCitations) {
            return;
        }

        let isMounted = true;

        const loadCitationStatuses = async () => {
            setIsLoadingStatuses(true);
            setStatusError(null);

            try {
                const statuses = await lookupService.getCitationStatuses();

                if (isMounted) {
                    setCitationStatuses(statuses);
                }

            } catch (error) {
                if (isMounted) {
                    setStatusError(
                        getResponseMessage(error) ||
                        'Unable to load citation statuses.'
                    );
                }

            } finally {
                if (isMounted) {
                    setIsLoadingStatuses(false);
                }
            }
        };

        loadCitationStatuses();

        return () => {
            isMounted = false;
        };
    }, [canManageCitations]);


    // =============================
    //        LOAD OFFENSE LOOKUPS
    // =============================

    useEffect(() => {
        if (!canManageCitations) {
            return;
        }

        let isMounted = true;

        const loadAvailableOffenses = async () => {
            setIsLoadingOffenses(true);
            setOffenseError(null);

            try {
                const offenseLookups =
                    await lookupService.getCitationOffenses();

                if (isMounted) {
                    setAvailableOffenses(offenseLookups);
                }

            } catch (error) {
                if (isMounted) {
                    setOffenseError(
                        getResponseMessage(error) ||
                        'Unable to load available offenses.'
                    );
                }

            } finally {
                if (isMounted) {
                    setIsLoadingOffenses(false);
                }
            }
        };

        loadAvailableOffenses();

        return () => {
            isMounted = false;
        };
    }, [canManageCitations]);


    // =============================
    //       RESET FORM STATE
    // =============================

    useEffect(() => {
        setSelectedStatus('');
        setStatusError(null);
        setStatusSuccess(null);

        setSelectedOffenseCodeId('');
        setOffenseError(null);
        setOffenseSuccess(null);

        setCommentError(null);
        setCommentSuccess(null);
        setMessage('');
        setIsPublic(false);

    }, [citationId, citationStatusCode]);


    if (!canManageCitations) {
        return null;
    }


    // =============================
    //          ADD COMMENT
    // =============================

    const handleAddComment = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage) {
            setCommentError('Please enter a comment.');
            return;
        }

        const request: CreateCitationCommentRequest = {
            citation_id: citationId,
            is_public: isPublic,
            message: trimmedMessage
        };

        setIsSubmittingComment(true);
        setCommentError(null);
        setCommentSuccess(null);

        try {
            await citationService.createCitationComment(request);

            await onCitationUpdated();

            setMessage('');
            setIsPublic(false);
            setCommentSuccess('Comment added successfully.');

        } catch (error) {
            setCommentError(
                getResponseMessage(error) ||
                'Unable to add comment. Please try again.'
            );

        } finally {
            setIsSubmittingComment(false);
        }
    };


    // =============================
    //        UPDATE STATUS
    // =============================

    const handleUpdateStatus = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!selectedStatus) {
            setStatusError('Please select a citation status.');
            return;
        }

        const statusCode = Number(selectedStatus);

        if (!Number.isSafeInteger(statusCode) || statusCode <= 0) {
            setStatusError('Please select a valid citation status.');
            return;
        }

        setIsUpdatingStatus(true);
        setStatusError(null);
        setStatusSuccess(null);

        try {
            await citationService.updateCitation(citationId, {
                citation_status_code: statusCode
            } as UpdateCitationRequest);

            await onCitationUpdated();

            setSelectedStatus('');
            setStatusSuccess('Citation status updated successfully.');

        } catch (error) {
            setStatusError(
                getResponseMessage(error) ||
                'Unable to update citation status. Please try again.'
            );

        } finally {
            setIsUpdatingStatus(false);
        }
    };


    // =============================
    //          ADD OFFENSE
    // =============================

    const handleAddOffense = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!selectedOffenseCodeId) {
            setOffenseError('Please select an offense.');
            return;
        }

        const offenseCodeId = Number(selectedOffenseCodeId);

        if (!Number.isSafeInteger(offenseCodeId) || offenseCodeId <= 0) {
            setOffenseError('Please select a valid offense.');
            return;
        }

        const alreadyAssigned = offenses.some(
            offense => offense.offense_code_id === offenseCodeId
        );

        if (alreadyAssigned) {
            setOffenseError(
                'This offense is already associated with the citation.'
            );
            return;
        }

        setIsAddingOffense(true);
        setOffenseError(null);
        setOffenseSuccess(null);

        try {
            await citationService.addCitationOffense(
                citationId,
                offenseCodeId
            );

            await onCitationUpdated();

            setSelectedOffenseCodeId('');
            setOffenseSuccess('Offense added successfully.');

        } catch (error) {
            setOffenseError(
                getResponseMessage(error) ||
                'Unable to add offense. Please try again.'
            );

        } finally {
            setIsAddingOffense(false);
        }
    };


    // =============================
    //         REMOVE OFFENSE
    // =============================

    const handleRemoveOffense = async (
        offenseId: number
    ) => {
        const confirmed = window.confirm(
            'Are you sure you want to remove this offense from the citation?'
        );

        if (!confirmed) {
            return;
        }

        setRemovingOffenseId(offenseId);
        setOffenseError(null);
        setOffenseSuccess(null);

        try {
            await citationService.removeCitationOffense(
                citationId,
                offenseId
            );

            await onCitationUpdated();

            setOffenseSuccess('Offense removed successfully.');

        } catch (error) {
            setOffenseError(
                getResponseMessage(error) ||
                'Unable to remove offense. Please try again.'
            );

        } finally {
            setRemovingOffenseId(null);
        }
    };


    // =============================
    //       AVAILABLE OFFENSES
    // =============================

    const unassignedOffenses = availableOffenses.filter(
        availableOffense =>
            !offenses.some(
                assignedOffense =>
                    assignedOffense.offense_code_id ===
                    availableOffense.offense_code_id
            )
    );


    return (
        <section className="citation-management">

            {/* Expandable Header */}

            <button
                type="button"
                className="citation-management__toggle"
                onClick={() => setIsExpanded(!isExpanded)}
                aria-expanded={isExpanded}
            >
                <span>Citation Management</span>

                <span className="citation-management__toggle-icon">
                    {isExpanded ? '−' : '+'}
                </span>
            </button>


            {isExpanded && (
                <div className="citation-management__content">


                    {/* ============================= */}
                    {/*        OFFENSE MANAGEMENT     */}
                    {/* ============================= */}

                    <div className="citation-management__section">
                        <h3>Manage Citation Offenses</h3>

                        <div className="citation-management__assigned-offenses">

                            {offenses.length === 0 ? (
                                <p className="citation-management__empty">
                                    No offenses are currently associated with this citation.
                                </p>
                            ) : (
                                offenses.map(offense => (
                                    <div
                                        className="citation-management__offense"
                                        key={offense.offense_id}
                                    >
                                        <div className="citation-management__offense-info">
                                            <strong>
                                                {offense.offense_code} - {offense.offense_name}
                                            </strong>

                                            <span>
                                                {formatCurrency(offense.charge)}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            className="citation-management__remove-button"
                                            onClick={() =>
                                                handleRemoveOffense(offense.offense_id)
                                            }
                                            disabled={
                                                isAddingOffense ||
                                                removingOffenseId !== null
                                            }
                                        >
                                            {removingOffenseId === offense.offense_id
                                                ? 'Removing...'
                                                : 'Remove'}
                                        </button>
                                    </div>
                                ))
                            )}

                        </div>


                        <form onSubmit={handleAddOffense}>
                            <div className="citation-management__field">
                                <label htmlFor="citation-offense">
                                    Add Offense
                                </label>

                                <Select
                                    id="citation-offense"
                                    value={selectedOffenseCodeId}
                                    onChange={(event) => {
                                        setSelectedOffenseCodeId(
                                            event.target.value
                                        );
                                        setOffenseError(null);
                                        setOffenseSuccess(null);
                                    }}
                                    disabled={
                                        isLoadingOffenses ||
                                        isAddingOffense ||
                                        removingOffenseId !== null ||
                                        unassignedOffenses.length === 0
                                    }
                                    placeholder={
                                        isLoadingOffenses
                                            ? 'Loading offenses...'
                                            : unassignedOffenses.length === 0
                                                ? 'No additional offenses available'
                                                : 'Please select an offense'
                                    }
                                    options={unassignedOffenses.map(offense => ({
                                        value: String(offense.offense_code_id),
                                        label: `${offense.offense_code} - ${offense.offense_name} (${formatCurrency(offense.charge)})`
                                    }))}
                                />
                            </div>

                            {offenseError && (
                                <p
                                    className="citation-management__message citation-management__message--error"
                                    role="alert"
                                >
                                    {offenseError}
                                </p>
                            )}

                            {offenseSuccess && (
                                <p
                                    className="citation-management__message citation-management__message--success"
                                    role="status"
                                >
                                    {offenseSuccess}
                                </p>
                            )}

                            <div className="citation-management__actions">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="md"
                                    loading={isAddingOffense}
                                    disabled={
                                        isLoadingOffenses ||
                                        isAddingOffense ||
                                        removingOffenseId !== null ||
                                        !selectedOffenseCodeId
                                    }
                                >
                                    Add Offense
                                </Button>
                            </div>
                        </form>
                    </div>


                    <div className="citation-management__divider" />


                    {/* ============================= */}
                    {/*          ADD COMMENT           */}
                    {/* ============================= */}

                    <div className="citation-management__section">
                        <h3>Add Comment</h3>

                        <form onSubmit={handleAddComment}>
                            <div className="citation-management__field">
                                <label htmlFor="citation-comment">
                                    Comment
                                </label>

                                <TextArea
                                    id="citation-comment"
                                    value={message}
                                    onChange={(event) =>
                                        setMessage(event.target.value)
                                    }
                                    placeholder="Enter a comment..."
                                    rows={4}
                                    required
                                    disabled={isSubmittingComment}
                                />
                            </div>

                            <div className="citation-management__field">
                                <Checkbox
                                    label="Make this comment public"
                                    description="Public comments are visible to the citation recipient."
                                    checked={isPublic}
                                    onChange={(event) =>
                                        setIsPublic(event.target.checked)
                                    }
                                    disabled={isSubmittingComment}
                                />
                            </div>

                            {commentError && (
                                <p
                                    className="citation-management__message citation-management__message--error"
                                    role="alert"
                                >
                                    {commentError}
                                </p>
                            )}

                            {commentSuccess && (
                                <p
                                    className="citation-management__message citation-management__message--success"
                                    role="status"
                                >
                                    {commentSuccess}
                                </p>
                            )}

                            <div className="citation-management__actions">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="md"
                                    loading={isSubmittingComment}
                                    disabled={!message.trim()}
                                >
                                    Add Comment
                                </Button>
                            </div>
                        </form>
                    </div>


                    <div className="citation-management__divider" />


                    {/* ============================= */}
                    {/*        CHANGE STATUS           */}
                    {/* ============================= */}

                    <div className="citation-management__section">
                        <h3>Change Citation Status</h3>

                        <form onSubmit={handleUpdateStatus}>
                            <div className="citation-management__field">
                                <label htmlFor="citation-status">
                                    Citation Status
                                </label>

                                <Select
                                    id="citation-status"
                                    value={selectedStatus}
                                    onChange={(event) => {
                                        setSelectedStatus(event.target.value);
                                        setStatusError(null);
                                        setStatusSuccess(null);
                                    }}
                                    disabled={
                                        isLoadingStatuses ||
                                        isUpdatingStatus
                                    }
                                    placeholder={
                                        isLoadingStatuses
                                            ? 'Loading statuses...'
                                            : 'Please select a status'
                                    }
                                    options={citationStatuses.map(status => ({
                                        value: String(status.id),
                                        label: status.name
                                    }))}
                                />
                            </div>

                            {statusError && (
                                <p
                                    className="citation-management__message citation-management__message--error"
                                    role="alert"
                                >
                                    {statusError}
                                </p>
                            )}

                            {statusSuccess && (
                                <p
                                    className="citation-management__message citation-management__message--success"
                                    role="status"
                                >
                                    {statusSuccess}
                                </p>
                            )}

                            <div className="citation-management__actions">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="md"
                                    loading={isUpdatingStatus}
                                    disabled={
                                        isLoadingStatuses ||
                                        isUpdatingStatus ||
                                        !selectedStatus ||
                                        Number(selectedStatus) === citationStatusCode
                                    }
                                >
                                    Update Status
                                </Button>
                            </div>
                        </form>
                    </div>

                </div>
            )}

        </section>
    );
};

export default CitationManagement;
