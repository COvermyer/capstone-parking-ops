
import React, { FormEvent, useEffect, useMemo, useState } from 'react';

import {
    Button,
    FormField,
    Select,
    DatePicker
} from '../../common';

import { SelectOption } from '../../common/Select/Select.types';

import { Lot } from '../../../models/lot.model';
import { VehicleResponse } from '../../../models/vehicle.model';

import lotService from '../../../services/lot.service';

import VehicleSearchModal from '../../vehicles/VehicleSearchModal/VehicleSearchModal';

import { IssuePermitFormProps } from './IssuePermitForm.types';

import './IssuePermitForm.css';

const IssuePermitForm = ({
    loading = false,
    onSubmit,
    onCancel
}: IssuePermitFormProps) => {
    const [lots, setLots] = useState<Lot[]>([]);
    const [lotsLoading, setLotsLoading] = useState(true);
    const [lotsError, setLotsError] = useState('');

    const [selectedVehicle, setSelectedVehicle] =
        useState<VehicleResponse | null>(null);

    const [selectedLotId, setSelectedLotId] = useState('');
    const [expirationDate, setExpirationDate] = useState('');

    const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
    const [vehicleError, setVehicleError] = useState('');

    useEffect(() => {
        let mounted = true;

        const loadLots = async () => {
            try {
                setLotsLoading(true);
                setLotsError('');

                const result = await lotService.getAllLots();

                if (mounted) {
                    setLots(result);
                }
            } catch (error) {
                console.error('Failed to load parking lots:', error);

                if (mounted) {
                    setLotsError('Unable to load parking lots.');
                }
            } finally {
                if (mounted) {
                    setLotsLoading(false);
                }
            }
        };

        loadLots();

        return () => {
            mounted = false;
        };
    }, []);

    const lotOptions: SelectOption[] = useMemo(
        () =>
            lots.map((lot) => ({
                value: String(lot.lot_id),
                label: `${lot.lot_code} - ${lot.lot_name}`
            })),
        [lots]
    );

    const handleVehicleSelect = (vehicle: VehicleResponse) => {
        if (vehicle.user_id === null || vehicle.user_id === undefined) {
            setSelectedVehicle(null);
            setVehicleError(
                'This vehicle must be associated with a user before a permit can be issued.'
            );
            return;
        }

        setSelectedVehicle(vehicle);
        setVehicleError('');
        setVehicleModalOpen(false);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!selectedVehicle) {
            setVehicleError('Please select a vehicle.');
            return;
        }

        if (
            selectedVehicle.user_id === null ||
            selectedVehicle.user_id === undefined
        ) {
            setVehicleError(
                'The selected vehicle must be associated with a user.'
            );
            return;
        }

        if (!selectedLotId) {
            return;
        }

        await onSubmit({
            user_id: selectedVehicle.user_id,
            vehicle_id: selectedVehicle.vehicle_id,
            lot_id: Number(selectedLotId),
            expiration_date: expirationDate
                ? `${expirationDate} 00:00:00`
                : null
        });
    };

    return (
        <>
            <form
                className="poms-issue-permit-form"
                onSubmit={handleSubmit}
            >
                {/* Vehicle selection */}
                <FormField
                    id="vehicle"
                    label="Vehicle"
                    required
                    error={vehicleError}
                >
                    <div className="poms-issue-permit-form__vehicle">
                        {selectedVehicle ? (
                            <div className="poms-issue-permit-form__vehicle-card">
                                <div className="poms-issue-permit-form__vehicle-details">
                                    <div className="poms-issue-permit-form__vehicle-header">
                                        <div>
                                            <strong className="poms-issue-permit-form__vehicle-plate">
                                                {selectedVehicle.state_abbreviation} / {selectedVehicle.plate_number}
                                            </strong>

                                            <span>
                                                {selectedVehicle.year} {selectedVehicle.make}
                                                {selectedVehicle.color
                                                    ? ` · ${selectedVehicle.color}`
                                                    : ''}
                                            </span>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="secondary"
                                            onClick={() => setVehicleModalOpen(true)}
                                            disabled={loading}
                                        >
                                            Change Vehicle
                                        </Button>
                                    </div>

                                    {selectedVehicle.vin && (
                                        <span>
                                            VIN: {selectedVehicle.vin}
                                        </span>
                                    )}

                                    <div className="poms-issue-permit-form__holder">
                                        <span>Permit Holder</span>

                                        <strong>
                                            {selectedVehicle.first_name} {selectedVehicle.last_name}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="poms-issue-permit-form__vehicle-empty">
                                <div>
                                    <strong>Select a Vehicle</strong>

                                    <p>
                                        Choose a registered vehicle to assign this parking permit.
                                    </p>
                                </div>

                                <Button
                                    type="button"
                                    variant="primary"
                                    onClick={() => setVehicleModalOpen(true)}
                                    disabled={loading}
                                >
                                    Select Vehicle
                                </Button>
                            </div>
                        )}
                    </div>
                </FormField>

                {/* Parking lot */}
                <FormField
                    id="lot_id"
                    label="Parking Lot"
                    required
                    error={lotsError}
                >
                    <Select
                        id="lot_id"
                        name="lot_id"
                        value={selectedLotId}
                        onChange={(event) =>
                            setSelectedLotId(event.target.value)
                        }
                        options={lotOptions}
                        placeholder={
                            lotsLoading
                                ? 'Loading parking lots...'
                                : 'Select a parking lot'
                        }
                        disabled={
                            loading ||
                            lotsLoading ||
                            lots.length === 0
                        }
                        required
                        fullWidth
                    />
                </FormField>

                {/* Expiration date */}
                <FormField
                    id="expiration_date"
                    label="Expiration Date"
                    description="The permit will expire at 0000 hours (midnight) on the selected date. Leave blank for no expiration."
                >
                    <DatePicker
                        id="expiration_date"
                        name="expiration_date"
                        value={expirationDate}
                        onChange={setExpirationDate}
                        size="md"
                        fullWidth
                        disabled={loading}
                    />
                </FormField>

                {/* Form actions */}
                <div className="poms-issue-permit-form__actions">
                    {onCancel && (
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                    )}

                    <Button
                        type="submit"
                        variant="primary"
                        disabled={
                            loading ||
                            !selectedVehicle ||
                            !selectedLotId ||
                            lotsLoading
                        }
                    >
                        {loading ? 'Issuing Permit...' : 'Issue Permit'}
                    </Button>
                </div>
            </form>

            {/* Vehicle search modal */}
            <VehicleSearchModal
                isOpen={vehicleModalOpen}
                onClose={() => setVehicleModalOpen(false)}
                onSelect={handleVehicleSelect}
            />
        </>
    );
};

export default IssuePermitForm;
