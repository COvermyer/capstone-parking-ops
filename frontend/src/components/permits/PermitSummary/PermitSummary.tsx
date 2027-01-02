
import './PermitSummary.css';

import {
    StatusBadge,
    StatusBadgeVariant,
    Button
} from '../../common';

import { Link } from 'react-router-dom';

import type { PermitAssignment } from '../../../models/permit-assignment.model';

interface PermitSummaryProps {
    permit: PermitAssignment | null;
    canEdit?: boolean;
    onEdit?: () => void;
    onClose?: () => void;
}

const PermitSummary = ({
    permit,
    canEdit = false,
    onEdit,
    onClose,
}: PermitSummaryProps) => {
    const formatDate = (date: string | null | undefined) => {
        if (!date) {
            return 'No Expiration';
        }

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not available';
        }

        return parsedDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const getStatusVariant = (status: string): StatusBadgeVariant => {
        switch (status.toLowerCase()) {
            case 'active':
                return 'success';

            case 'lost':
            case 'stolen':
            case 'suspended':
                return 'warning';

            case 'revoked':
                return 'danger';

            case 'expired':
                return 'neutral';

            default:
                return 'info';
        }
    };

    if (!permit) {
        return null;
    }

    return (
        <div className="permit-summary-container">
            <section className="permit-summary">

                {/* Header */}
                <div className="permit-summary__header">
                    <div className="permit-summary__header-info">
                        <span className="permit-summary__eyebrow">
                            Permit Summary
                        </span>

                        <div className="permit-summary__title-row">
                            <h2>{permit.barcode}</h2>

                            <StatusBadge
                                label={permit.permit_status}
                                variant={getStatusVariant(permit.permit_status)}
                                size="md"
                                dot
                            />
                        </div>
                    </div>

                    {onClose && (
                        <button
                            type="button"
                            className="permit-summary__close"
                            onClick={onClose}
                            aria-label="Close permit summary"
                        >
                            ×
                        </button>
                    )}
                </div>

                {/* Permit Information */}
                <section className="permit-summary__section permit-summary__section--permit">
                    <div className="permit-summary__section-header">
                        <h3>Permit Information</h3>
                        <span className="permit-summary__section-description">
                            Assignment and validity
                        </span>
                    </div>

                    <div className="permit-summary__details">
                        <div>
                            <span>Barcode</span>
                            <strong>{permit.barcode}</strong>
                        </div>

                        <div>
                            <span>Permit Holder</span>
                            <Link
                                to={`/users/summary/${permit.user_id}`}
                                className="permit-summary__holder-link"
                            >
                                {permit.user.first_name} {permit.user.last_name}
                                {permit.user.company_id && (
                                    <span className="permit-summary__company-id">
                                        {' '}({permit.user.company_id})
                                    </span>
                                )}
                            </Link>
                        </div>

                        <div>
                            <span>Date Issued</span>
                            <strong>{formatDate(permit.created)}</strong>
                        </div>

                        <div>
                            <span>Expiration Date</span>
                            <strong>{formatDate(permit.expiration_date)}</strong>
                        </div>
                    </div>
                </section>

                {/* Vehicle Information */}
                <section className="permit-summary__section permit-summary__section--vehicle">
                    <div className="permit-summary__section-header">
                        <h3>Vehicle Information</h3>
                        <span className="permit-summary__section-description">
                            Registered vehicle
                        </span>
                    </div>

                    <div className="permit-summary__details">
                        <div>
                            <span>License Plate</span>
                            <strong>
                                {permit.vehicle.state_abbreviation} / {permit.vehicle.plate_number}
                            </strong>
                        </div>

                        <div>
                            <span>Vehicle</span>
                            <strong>
                                {permit.vehicle.year} {permit.vehicle.make}
                            </strong>
                        </div>

                        <div>
                            <span>Color</span>
                            <strong>{permit.vehicle.color}</strong>
                        </div>

                        <div>
                            <span>VIN</span>
                            <strong>{permit.vehicle.vin || '—'}</strong>
                        </div>
                    </div>
                </section>

                {/* Parking Lot Information */}
                <section className="permit-summary__section permit-summary__section--lot">
                    <div className="permit-summary__section-header">
                        <h3>Parking Lot</h3>
                        <span className="permit-summary__section-description">
                            Assigned parking location
                        </span>
                    </div>

                    <div className="permit-summary__details">
                        <div>
                            <span>Lot Name</span>
                            <strong>{permit.lot.lot_name}</strong>
                        </div>

                        <div>
                            <span>Lot Code</span>
                            <strong>{permit.lot.lot_code}</strong>
                        </div>
                    </div>
                </section>

                {/* Actions */}
                {canEdit && onEdit && (
                    <div className="permit-summary__footer">
                        <Button
                            type="button"
                            variant="primary"
                            onClick={onEdit}
                        >
                            Edit Permit
                        </Button>
                    </div>
                )}
            </section>
        </div>
    );
};

export default PermitSummary;
