import { FormEvent, useEffect, useMemo, useState } from 'react';

import {
    Button,
    FormField,
    MultiSelect,
    Select,
    TextArea,
} from '../../common';

import { SelectOption } from '../../common/Select/Select.types';

import {
    CitationOffenseLookup,
    LookupRecord,
} from '../../../models/lookup.model';

import { VehicleResponse } from '../../../models/vehicle.model';

import lookupService from '../../../services/lookup.service';

import VehicleSearchModal from '../../vehicles/VehicleSearchModal/VehicleSearchModal';

import {
    CitationFormProps,
    CitationFormValues,
} from './CitationForm.types';

import './CitationForm.css';

const CitationForm = ({
    loading = false,
    onSubmit,
    onCancel,
}: CitationFormProps) => {
    const [statuses, setStatuses] = useState<LookupRecord[]>([]);
    const [offenses, setOffenses] = useState<CitationOffenseLookup[]>([]);

    const [selectedVehicle, setSelectedVehicle] =
        useState<VehicleResponse | null>(null);

    const [citationStatus, setCitationStatus] = useState('');

    const [selectedOffenses, setSelectedOffenses] =
        useState<string[]>([]);

    const [comment, setComment] = useState('');
    const [isPublic, setIsPublic] = useState(true);

    const [vehicleModalOpen, setVehicleModalOpen] = useState(false);

    const [loadingLookups, setLoadingLookups] = useState(true);
    const [lookupError, setLookupError] = useState('');
    const [vehicleError, setVehicleError] = useState('');
    const [offenseError, setOffenseError] = useState('');

    useEffect(() => {
        let isMounted = true;

        const loadLookups = async () => {
            setLoadingLookups(true);
            setLookupError('');

            try {
                const [statusResults, offenseResults] =
                    await Promise.all([
                        lookupService.getCitationStatuses(),
                        lookupService.getCitationOffenses(),
                    ]);

                if (!isMounted) return;

                setStatuses(statusResults);
                setOffenses(offenseResults);

                const openStatus = statusResults.find(
                    (status) => status.name.toUpperCase() === 'OPEN',
                );

                if (openStatus) {
                    setCitationStatus(String(openStatus.id));
                } else if (statusResults.length > 0) {
                    setCitationStatus(String(statusResults[0].id));
                }
            } catch (error) {
                console.error('Failed to load citation lookups:', error);

                if (isMounted) {
                    setLookupError(
                        'Unable to load citation statuses and offenses. Please try again.',
                    );
                }
            } finally {
                if (isMounted) {
                    setLoadingLookups(false);
                }
            }
        };

        loadLookups();

        return () => {
            isMounted = false;
        };
    }, []);

    const statusOptions: SelectOption[] = useMemo(
        () =>
            statuses.map((status) => ({
                value: String(status.id),
                label: status.name,
            })),
        [statuses],
    );

    const offenseOptions: SelectOption[] = useMemo(
        () =>
            offenses.map((offense) => ({
                value: String(offense.offense_code_id),
                label: `${offense.offense_code} - ${offense.offense_name} ($${Number(offense.charge).toFixed(2)})`,
            })),
        [offenses],
    );

    const selectedOffenseRecords = useMemo(
        () =>
            offenses.filter((offense) =>
                selectedOffenses.includes(
                    String(offense.offense_code_id),
                ),
            ),
        [offenses, selectedOffenses],
    );

    const totalCharge = useMemo(
        () =>
            selectedOffenseRecords.reduce(
                (total, offense) => total + Number(offense.charge),
                0,
            ),
        [selectedOffenseRecords],
    );

    const handleVehicleSelect = (vehicle: VehicleResponse) => {
        setSelectedVehicle(vehicle);
        setVehicleError('');
    };

    const handleOffenseChange = (values: string[]) => {
        setSelectedOffenses(values);
        setOffenseError('');
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (loading || loadingLookups) return;

        let hasError = false;

        if (!selectedVehicle) {
            setVehicleError('Select a vehicle before creating the citation.');
            hasError = true;
        }

        if (selectedOffenses.length === 0) {
            setOffenseError('Select at least one offense.');
            hasError = true;
        }

        if (!citationStatus) {
            setLookupError('Select a citation status.');
            hasError = true;
        }

        if (hasError || !selectedVehicle) return;

        const values: CitationFormValues = {
            citation_status_code: Number(citationStatus),
            vehicle_id: selectedVehicle.vehicle_id,
            location_id: 1,
            offense_code_ids: selectedOffenses.map(Number),
            comments: comment.trim()
                ? [
                    {
                        is_public: isPublic,
                        message: comment.trim(),
                    },
                ]
                : [],
        };

        if (selectedVehicle.user_id !== null) {
            values.user_id = selectedVehicle.user_id;
        }

        await onSubmit(values);
    };

    return (
        <>
            <form
                className="poms-citation-form"
                onSubmit={handleSubmit}
            >
                {/* Citation Information */}
                <section className="poms-citation-form__section">
                    <div className="poms-citation-form__section-header">
                        <h3 className="poms-citation-form__section-title">
                            Citation Information
                        </h3>

                        <p className="poms-citation-form__section-description">
                            Select the status and vehicle associated with
                            this citation.
                        </p>
                    </div>

                    <div className="poms-citation-form__grid">
                        <FormField
                            id="citation_status_code"
                            label="Citation Status"
                            required
                        >
                            <Select
                                id="citation_status_code"
                                name="citation_status_code"
                                value={citationStatus}
                                onChange={(event) =>
                                    setCitationStatus(event.target.value)
                                }
                                options={statusOptions}
                                placeholder="Select a citation status"
                                disabled={loading || loadingLookups}
                                required
                                fullWidth
                            />
                        </FormField>
                    </div>
                </section>

                {/* Vehicle Selection */}
                <section className="poms-citation-form__section">
                    <div className="poms-citation-form__section-header">
                        <h3 className="poms-citation-form__section-title">
                            Vehicle
                        </h3>

                        <p className="poms-citation-form__section-description">
                            Search for and select the vehicle receiving
                            the citation.
                        </p>
                    </div>

                    <div className="poms-citation-form__vehicle">
                        {selectedVehicle ? (
                            <div className="poms-citation-form__vehicle-card">
                                <div className="poms-citation-form__vehicle-details">
                                    <span className="poms-citation-form__vehicle-plate">
                                        {selectedVehicle.plate_number}
                                    </span>

                                    <span>
                                        {selectedVehicle.year}{' '}
                                        {selectedVehicle.make}
                                    </span>

                                    <span>
                                        {selectedVehicle.color} /{' '}
                                        {selectedVehicle.state_abbreviation}
                                    </span>

                                    {selectedVehicle.vin && (
                                        <span>
                                            VIN: {selectedVehicle.vin}
                                        </span>
                                    )}

                                    <span>
                                        Vehicle ID: {selectedVehicle.vehicle_id}
                                    </span>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        setVehicleModalOpen(true)
                                    }
                                    disabled={loading}
                                >
                                    Change Vehicle
                                </Button>
                            </div>
                        ) : (
                            <div className="poms-citation-form__vehicle-empty">
                                <p>No vehicle selected.</p>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        setVehicleModalOpen(true)
                                    }
                                    disabled={loading}
                                >
                                    Search Vehicles
                                </Button>
                            </div>
                        )}

                        {vehicleError && (
                            <p className="poms-citation-form__error">
                                {vehicleError}
                            </p>
                        )}
                    </div>
                </section>

                {/* Offenses */}
                <section className="poms-citation-form__section">
                    <div className="poms-citation-form__section-header">
                        <h3 className="poms-citation-form__section-title">
                            Citation Offenses
                        </h3>

                        <p className="poms-citation-form__section-description">
                            Select one or more offenses associated with
                            this citation.
                        </p>
                    </div>

                    <FormField
                        id="citation_offenses"
                        label="Offenses"
                        required
                        error={offenseError}
                    >
                        <MultiSelect
                            name="citation_offenses"
                            options={offenseOptions}
                            value={selectedOffenses}
                            onChange={handleOffenseChange}
                            placeholder="Select citation offenses"
                            searchPlaceholder="Search offenses..."
                            noOptionsMessage="No offenses available"
                            searchable
                            clearable
                            disabled={loading || loadingLookups}
                            invalid={Boolean(offenseError)}
                            fullWidth
                        />
                    </FormField>

                    {selectedOffenseRecords.length > 0 && (
                        <div className="poms-citation-form__selected-offenses">
                            <h4>Selected Offenses</h4>

                            {selectedOffenseRecords.map((offense) => (
                                <div
                                    key={offense.offense_code_id}
                                    className="poms-citation-form__offense-row"
                                >
                                    <div>
                                        <strong>
                                            {offense.offense_code}
                                        </strong>

                                        <span>
                                            {offense.offense_name}
                                        </span>
                                    </div>

                                    <span>
                                        ${Number(offense.charge).toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="poms-citation-form__total">
                        <span>Total Citation Charge</span>

                        <strong>
                            ${totalCharge.toFixed(2)}
                        </strong>
                    </div>
                </section>

                {/* Comments */}
                <section className="poms-citation-form__section">
                    <div className="poms-citation-form__section-header">
                        <h3 className="poms-citation-form__section-title">
                            Comments
                        </h3>

                        <p className="poms-citation-form__section-description">
                            Add an optional comment to the citation.
                        </p>
                    </div>

                    <FormField
                        id="citation_comment"
                        label="Comment"
                        description="Comments can be public or restricted to administrators."
                    >
                        <TextArea
                            id="citation_comment"
                            name="citation_comment"
                            value={comment}
                            onChange={(event) =>
                                setComment(event.target.value)
                            }
                            placeholder="Enter a citation comment..."
                            rows={4}
                            disabled={loading}
                            fullWidth
                        />
                    </FormField>

                    <label className="poms-citation-form__checkbox">
                        <input
                            type="checkbox"
                            checked={isPublic}
                            onChange={(event) =>
                                setIsPublic(event.target.checked)
                            }
                            disabled={loading}
                        />

                        <span>Public comment</span>
                    </label>

                    <p className="poms-citation-form__help">
                        {isPublic
                            ? 'This comment will be visible to users who can view the citation.'
                            : 'This comment will only be visible to ADMIN and SYSADMIN users.'}
                    </p>
                </section>

                {lookupError && (
                    <div className="poms-citation-form__alert" role="alert">
                        {lookupError}
                    </div>
                )}

                {/* Form Actions */}
                <div className="poms-citation-form__actions">
                    {onCancel && (
                        <Button
                            type="button"
                            variant="outline"
                            size="md"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                    )}

                    <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        loading={loading}
                        disabled={loading || loadingLookups}
                    >
                        Create Citation
                    </Button>
                </div>
            </form>

            <VehicleSearchModal
                isOpen={vehicleModalOpen}
                onClose={() => setVehicleModalOpen(false)}
                onSelect={handleVehicleSelect}
            />
        </>
    );
};

export default CitationForm;