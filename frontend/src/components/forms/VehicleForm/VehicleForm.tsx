
import React, { useEffect, useState } from 'react';

import {
    Button,
    FormField,
    Input,
    Select,
} from '../../common';

import { useAuth } from '../../../contexts/AuthContext';

import { AllLookups } from '../../../models/lookup.model';
import { User } from '../../../models/user.model';

import {
    VehicleResponse,
    CreateVehicleRequest,
    UpdateVehicleRequest,
} from '../../../models/vehicle.model';

import lookupService from '../../../services/lookup.service';
import vehicleService from '../../../services/vehicle.service';

import UserSearchModal from '../../users/UserSearchModal/UserSearchModal';

import './VehicleForm.css';

interface VehicleFormProps {
    vehicle?: VehicleResponse;
    onSuccess?: (vehicle: VehicleResponse) => void;
    onCancel?: () => void;
}

const VehicleForm: React.FC<VehicleFormProps> = ({
    vehicle,
    onSuccess,
    onCancel,
}) => {
    const { user } = useAuth();

    // =============================
    //             STATE
    // =============================

    const [lookups, setLookups] = useState<AllLookups | null>(null);

    const [lookupLoading, setLookupLoading] = useState(true);
    const [lookupError, setLookupError] = useState(false);

    const [color, setColor] = useState('');
    const [year, setYear] = useState('');
    const [make, setMake] = useState('');
    const [stateAbbreviation, setStateAbbreviation] = useState('');
    const [plateNumber, setPlateNumber] = useState('');
    const [vin, setVin] = useState('');

    const [selectedOwner, setSelectedOwner] = useState<User | null>(null);
    const [ownerSelectionChanged, setOwnerSelectionChanged] = useState(false);
    const [isUserSearchOpen, setIsUserSearchOpen] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const isEditing = Boolean(vehicle);

    // =============================
    //          PERMISSIONS
    // =============================

    const canAssignOwner = Boolean(
        user?.roles?.some((role) =>
            ['ADMIN', 'SYSADMIN'].includes(role)
        )
    );

    // =============================
    //       INITIALIZE FORM
    // =============================

    useEffect(() => {
        if (!vehicle) {
            setColor('');
            setYear('');
            setMake('');
            setStateAbbreviation('');
            setPlateNumber('');
            setVin('');
            setSelectedOwner(null);
            setOwnerSelectionChanged(false);
            return;
        }

        setColor(vehicle.color);
        setYear(String(vehicle.year));
        setMake(vehicle.make);
        setStateAbbreviation(vehicle.state_abbreviation);
        setPlateNumber(vehicle.plate_number);
        setVin(vehicle.vin ?? '');
        setSelectedOwner(null);
        setOwnerSelectionChanged(false);
    }, [vehicle]);

    // =============================
    //       LOAD LOOKUPS
    // =============================

    useEffect(() => {
        let isMounted = true;

        const loadLookups = async () => {
            setLookupLoading(true);
            setLookupError(false);

            try {
                const response = await lookupService.getAllLookups();

                if (isMounted) {
                    setLookups(response);
                }
            } catch (error) {
                console.error(
                    '[VehicleForm] Failed to load lookups:',
                    error
                );

                if (isMounted) {
                    setLookupError(true);
                }
            } finally {
                if (isMounted) {
                    setLookupLoading(false);
                }
            }
        };

        loadLookups();

        return () => {
            isMounted = false;
        };
    }, []);

    // =============================
    //          FORM SUBMISSION
    // =============================

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setSubmitError('');
        setSuccessMessage('');

        if (!user) {
            setSubmitError(
                'Unable to identify the authenticated user.'
            );
            return;
        }

        if (!lookups) {
            setSubmitError(
                'Vehicle lookup information is unavailable.'
            );
            return;
        }

        const parsedYear = Number(year);

        if (!Number.isInteger(parsedYear) || parsedYear <= 0) {
            setSubmitError('Please enter a valid vehicle year.');
            return;
        }

        if (!color || !make || !stateAbbreviation) {
            setSubmitError(
                'Please complete all required vehicle fields.'
            );
            return;
        }

        if (!plateNumber.trim()) {
            setSubmitError('License plate number is required.');
            return;
        }

        setSubmitting(true);

        try {
            let savedVehicle: VehicleResponse;

            if (isEditing && vehicle) {
                const request: UpdateVehicleRequest = {
                    color,
                    year: parsedYear,
                    make,
                    state_abbreviation: stateAbbreviation,
                    plate_number: plateNumber.trim(),
                    vin: vin.trim() || null,
                };

                // Only administrators can change vehicle ownership.
                // If they have not changed the owner, omit user_id so
                // the existing assignment remains unchanged.
                if (canAssignOwner && ownerSelectionChanged) {
                    request.user_id = selectedOwner?.user_id ?? null;
                }

                savedVehicle = await vehicleService.updateVehicle(
                    vehicle.vehicle_id,
                    request
                );

                setSuccessMessage('Vehicle updated successfully.');
            } else {
                // Regular users are always assigned as the vehicle owner.
                // Administrators can select another user or leave it unassigned.
                const ownerId = canAssignOwner
                    ? selectedOwner?.user_id ?? null
                    : user.user_id;

                const request: CreateVehicleRequest = {
                    user_id: ownerId,
                    color,
                    year: parsedYear,
                    make,
                    state_abbreviation: stateAbbreviation,
                    plate_number: plateNumber.trim(),
                    vin: vin.trim() || null,
                };

                savedVehicle = await vehicleService.createVehicle(request);

                setSuccessMessage('Vehicle created successfully.');
            }

            onSuccess?.(savedVehicle);
        } catch (error) {
            console.error(
                `[VehicleForm] Failed to ${isEditing ? 'update' : 'create'} vehicle:`,
                error
            );

            const apiError = error as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            };

            setSubmitError(
                apiError.response?.data?.message ||
                `Unable to ${isEditing ? 'update' : 'create'} vehicle. Please try again.`
            );
        } finally {
            setSubmitting(false);
        }
    };

    // =============================
    //          OWNER SELECTION
    // =============================

    const handleOwnerSelect = (selectedUser: User) => {
        setSelectedOwner(selectedUser);
        setOwnerSelectionChanged(true);
        setIsUserSearchOpen(false);
    };

    const handleClearOwner = () => {
        setSelectedOwner(null);
        setOwnerSelectionChanged(true);
    };

    // =============================
    //       CURRENT OWNER DISPLAY
    // =============================

    const hasExistingOwner = Boolean(
        isEditing &&
        vehicle?.user_id !== null &&
        vehicle?.user_id !== undefined
    );

    const showExistingOwner = Boolean(
        hasExistingOwner &&
        !ownerSelectionChanged &&
        !selectedOwner
    );

    // =============================
    //             RENDER
    // =============================

    if (lookupLoading) {
        return (
            <div className="poms-vehicle-form__loading">
                Loading vehicle information...
            </div>
        );
    }

    if (lookupError || !lookups) {
        return (
            <div className="poms-vehicle-form__error">
                Unable to load vehicle lookup information.
                Please refresh the page and try again.
            </div>
        );
    }

    return (
        <>
            <form
                className="poms-vehicle-form"
                onSubmit={handleSubmit}
            >
                {/* OWNER - ADMIN AND SYSADMIN ONLY */}

                {canAssignOwner && (
                    <section className="poms-vehicle-form__section">
                        <h3>Vehicle Owner</h3>

                        <div className="poms-vehicle-form__owner">
                            {selectedOwner ? (
                                <div className="poms-vehicle-form__selected-owner">
                                    <div>
                                        <strong>
                                            {selectedOwner.first_name}{' '}
                                            {selectedOwner.last_name}
                                        </strong>

                                        <span>
                                            {selectedOwner.username}
                                            {selectedOwner.company_id
                                                ? ` | ${selectedOwner.company_id}`
                                                : ''}
                                        </span>
                                    </div>

                                    <div className="poms-vehicle-form__owner-actions">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setIsUserSearchOpen(true)
                                            }
                                        >
                                            Change
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleClearOwner}
                                        >
                                            Clear
                                        </Button>
                                    </div>
                                </div>
                            ) : showExistingOwner ? (
                                <div className="poms-vehicle-form__selected-owner">
                                    <div>
                                        <strong>
                                            {vehicle?.first_name}{' '}
                                            {vehicle?.last_name}
                                        </strong>

                                        <span>
                                            Existing vehicle owner
                                        </span>
                                    </div>

                                    <div className="poms-vehicle-form__owner-actions">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setIsUserSearchOpen(true)
                                            }
                                        >
                                            Change
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleClearOwner}
                                        >
                                            Clear
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="poms-vehicle-form__unassigned-owner">
                                    <span>
                                        {isEditing
                                            ? 'This vehicle is currently unassigned.'
                                            : 'No owner selected. This vehicle will be created without an associated user.'}
                                    </span>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() =>
                                            setIsUserSearchOpen(true)
                                        }
                                    >
                                        Select Owner
                                    </Button>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* VEHICLE INFORMATION */}

                <section className="poms-vehicle-form__section">
                    <h3>Vehicle Information</h3>

                    <div className="poms-vehicle-form__grid">
                        <FormField
                            id="vehicle-year"
                            label="Year"
                            required
                        >
                            <Input
                                id="vehicle-year"
                                type="number"
                                min="1"
                                step="1"
                                value={year}
                                onChange={(event) =>
                                    setYear(event.target.value)
                                }
                                placeholder="e.g. 2024"
                                required
                                fullWidth
                            />
                        </FormField>

                        <FormField
                            id="vehicle-make"
                            label="Make"
                            required
                        >
                            <Select
                                id="vehicle-make"
                                value={make}
                                onChange={(event) =>
                                    setMake(event.target.value)
                                }
                                options={lookups.vehicleMakes.map((item) => ({
                                    label: item.name,
                                    value: item.name,
                                }))}
                                placeholder="Select a make"
                                required
                                fullWidth
                            />
                        </FormField>

                        <FormField
                            id="vehicle-color"
                            label="Color"
                            required
                        >
                            <Select
                                id="vehicle-color"
                                value={color}
                                onChange={(event) =>
                                    setColor(event.target.value)
                                }
                                options={lookups.colors.map((item) => ({
                                    label: item.name,
                                    value: item.name,
                                }))}
                                placeholder="Select a color"
                                required
                                fullWidth
                            />
                        </FormField>

                        <FormField
                            id="vehicle-state"
                            label="Registration State"
                            required
                        >
                            <Select
                                id="vehicle-state"
                                value={stateAbbreviation}
                                onChange={(event) =>
                                    setStateAbbreviation(event.target.value)
                                }
                                options={lookups.states.map((item) => ({
                                    label: `${item.state_name} (${item.state_abbreviation})`,
                                    value: item.state_abbreviation,
                                }))}
                                placeholder="Select a state"
                                required
                                fullWidth
                            />
                        </FormField>

                        <FormField
                            id="vehicle-plate"
                            label="License Plate Number"
                            required
                        >
                            <Input
                                id="vehicle-plate"
                                type="text"
                                value={plateNumber}
                                onChange={(event) =>
                                    setPlateNumber(event.target.value)
                                }
                                placeholder="Enter plate number"
                                required
                                fullWidth
                            />
                        </FormField>

                        <FormField
                            id="vehicle-vin"
                            label="VIN"
                            description="Vehicle Identification Number (optional)"
                        >
                            <Input
                                id="vehicle-vin"
                                type="text"
                                value={vin}
                                onChange={(event) =>
                                    setVin(event.target.value)
                                }
                                placeholder="Enter VIN"
                                fullWidth
                            />
                        </FormField>
                    </div>
                </section>

                {/* FEEDBACK */}

                {submitError && (
                    <div
                        className="poms-vehicle-form__error"
                        role="alert"
                    >
                        {submitError}
                    </div>
                )}

                {successMessage && (
                    <div
                        className="poms-vehicle-form__success"
                        role="status"
                    >
                        {successMessage}
                    </div>
                )}

                {/* ACTIONS */}

                <div className="poms-vehicle-form__actions">
                    {onCancel && (
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onCancel}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                    )}

                    <Button
                        type="submit"
                        variant="primary"
                        loading={submitting}
                        disabled={submitting || !user}
                    >
                        {isEditing ? 'Save Changes' : 'Create Vehicle'}
                    </Button>
                </div>
            </form>

            {/* USER SEARCH MODAL */}

            {canAssignOwner && (
                <UserSearchModal
                    isOpen={isUserSearchOpen}
                    onClose={() => setIsUserSearchOpen(false)}
                    onSelect={handleOwnerSelect}
                />
            )}
        </>
    );
};

export default VehicleForm;
