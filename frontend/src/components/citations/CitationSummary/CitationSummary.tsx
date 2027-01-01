import './CitationSummary.css';

import StatusBadge from '../../common/StatusBadge';
import { StatusBadgeVariant } from '../../common/StatusBadge';

import CitationManagement from '../CitationManagement/CitationManagement';

import { Link } from 'react-router-dom';

export interface CitationSummaryData {
    citation_id: number;
    barcode: string;
    created: string;
    user_id: number;

    user: {
        first_name: string;
        last_name: string;
    };

    vehicle: {
    make: string;
    state_name: string;
    state_abbreviation: string;
    plate_number: string;
};

    citation_status: string;
    citation_status_code: number;
    total_charge: number;

    offenses: {
        offense_id: number;
        offense_code_id: number;
        offense_code: string;
        offense_name: string;
        charge: number;
    }[];

    comments: {
        comment_id: number;
        citation_id: number;
        is_public: number;
        message: string;
    }[];
}

interface CitationSummaryProps {
    citation: CitationSummaryData | null;
    loading?: boolean;
    error?: string | null;
    onClose?: () => void;
    onCitationUpdated?: () => Promise<void> | void;
}

const CitationSummary = ({
    citation,
    loading = false,
    error = null,
    onClose,
    onCitationUpdated
}: CitationSummaryProps) => {
    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

    const getStatusVariant = (
        status: string
    ): StatusBadgeVariant => {
        switch (status.toUpperCase()) {
            case 'OPEN':
                return 'danger';

            case 'CLOSED':
                return 'success';

            case 'CANCELLED':
                return 'neutral';

            default:
                return 'neutral';
        }
    };

    if (loading) {
        return (
            <section className="citation-summary">
                <div className="citation-summary__state">
                    Loading citation details...
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="citation-summary">
                <div className="citation-summary__state citation-summary__state--error">
                    {error}
                </div>
            </section>
        );
    }

    if (!citation) {
        return null;
    }

    return (
        <div className="citation-summary-container">
            <section className="citation-summary">
                <div className="citation-summary__header">
                    <div className="citation-summary__header-info">
                        <span className="citation-summary__eyebrow">
                            Citation Summary
                        </span>

                        <div className="citation-summary__title-row">
                            <h2>{citation.barcode}</h2>

                            <StatusBadge
                                label={citation.citation_status}
                                variant={getStatusVariant(citation.citation_status)}
                                size="md"
                                dot
                            />
                        </div>
                    </div>

                    {onClose && (
                        <button
                            type="button"
                            className="citation-summary__close"
                            onClick={onClose}
                            aria-label="Close citation summary"
                        >
                            ×
                        </button>
                    )}
                </div>

                <div className="citation-summary__section">
                    <h3>Citation Information</h3>

                    <div className="citation-summary__details">
                        <div>
                            <span>Barcode</span>
                            <strong>{citation.barcode}</strong>
                        </div>

                        <div>
                            <span>Recipient</span>
                            <Link
                                to={`/users/summary/${citation.user_id}`}
                                className="citation-summary__recipient-link"
                            >
                                {citation.user.first_name} {citation.user.last_name}
                            </Link>
                        </div>

                        <div>
                            <span>Vehicle</span>
                            <strong>
                                {citation.vehicle.make} (
                                {citation.vehicle.state_abbreviation}-
                                {citation.vehicle.plate_number})
                            </strong>
                        </div>

                        <div>
                            <span>Date Created</span>
                            <strong>{formatDate(citation.created)}</strong>
                        </div>
                    </div>
                </div>

                <div className="citation-summary__section">
                    <div className="citation-summary__section-header">
                        <h3>Offenses</h3>
                        <span>{citation.offenses.length} offense(s)</span>
                    </div>

                    {citation.offenses.length === 0 ? (
                        <p className="citation-summary__empty">
                            No offenses associated with this citation.
                        </p>
                    ) : (
                        <div className="citation-summary__offenses">
                            {citation.offenses.map((offense) => (
                                <div
                                    className="citation-summary__offense"
                                    key={offense.offense_code_id}
                                >
                                    <div className="citation-summary__offense-info">
                                        <strong>
                                            {offense.offense_code} - {offense.offense_name}
                                        </strong>
                                    </div>

                                    <strong className="citation-summary__offense-charge">
                                        {formatCurrency(offense.charge)}
                                    </strong>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="citation-summary__section">
                    <div className="citation-summary__section-header">
                        <h3>Comments</h3>
                        <span>{citation.comments.length} comment(s)</span>
                    </div>

                    {citation.comments.length === 0 ? (
                        <p className="citation-summary__empty">
                            No comments have been added to this citation.
                        </p>
                    ) : (
                        <div className="citation-summary__comments">
                            {citation.comments.map((comment) => (
                                <div
                                    className="citation-summary__comment"
                                    key={comment.comment_id}
                                >
                                    <StatusBadge
                                        label={comment.is_public ? 'PUBLIC' : 'PRIVATE'}
                                        variant="neutral"
                                        size="sm"
                                    />

                                    <p>{comment.message}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="citation-summary__footer">
                    <span>Final Citation Charge</span>
                    <strong>{formatCurrency(citation.total_charge)}</strong>
                </div>
            </section>

            {onCitationUpdated && (
                <CitationManagement
                    citationId={citation.citation_id}
                    citationStatusCode={citation.citation_status_code}
                    offenses={citation.offenses ?? []}
                    onCitationUpdated={onCitationUpdated}
                />
            )}
        </div>
    );
};

export default CitationSummary;