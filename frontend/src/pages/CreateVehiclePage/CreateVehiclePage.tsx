
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';

import VehicleForm from '../../components/forms/VehicleForm';

import { VehicleResponse } from '../../models/vehicle.model';

import vehicleService from '../../services/vehicle.service';

import './CreateVehiclePage.css';

const CreateVehiclePage = () => {
    const navigate = useNavigate();
    const { vehicleId } = useParams<{ vehicleId: string }>();
    const { user } = useAuth();

    const isEditing = Boolean(vehicleId);

    const [vehicle, setVehicle] = useState<VehicleResponse | null>(null);
    const [loading, setLoading] = useState(isEditing);
    const [loadError, setLoadError] = useState('');

    const canAssignOwner = Boolean(
        user?.roles?.some((role) =>
            ['ADMIN', 'SYSADMIN'].includes(role)
        )
    );

    // =============================
    //          LOAD VEHICLE
    // =============================

    const loadVehicle = useCallback(async () => {
        if (!vehicleId) {
            setVehicle(null);
            setLoading(false);
            setLoadError('');
            return;
        }

        const parsedVehicleId = Number(vehicleId);

        if (
            !Number.isInteger(parsedVehicleId) ||
            parsedVehicleId <= 0
        ) {
            setLoadError('Invalid vehicle ID.');
            setLoading(false);
            return;
        }

        setLoading(true);
        setLoadError('');

        try {
            const response = await vehicleService.getVehicleById(
                parsedVehicleId
            );

            setVehicle(response);
        } catch (error) {
            console.error(
                '[CreateVehiclePage] Failed to load vehicle:',
                error
            );

            const apiError = error as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            };

            setLoadError(
                apiError.response?.data?.message ||
                'Unable to load this vehicle. You may not have permission to view it.'
            );
        } finally {
            setLoading(false);
        }
    }, [vehicleId]);

    useEffect(() => {
        loadVehicle();
    }, [loadVehicle]);

    // =============================
    //             ACTIONS
    // =============================

    const handleSaveVehicle = (
        savedVehicle: VehicleResponse
    ) => {
        if (!savedVehicle) {
            return;
        }

        navigate('/vehicles');
    };

    const handleCancel = () => {
        navigate('/vehicles');
    };

    // =============================
    //             RENDER
    // =============================

    const pageTitle = isEditing
        ? 'Edit Vehicle'
        : 'Register Vehicle';

    const pageDescription = isEditing
        ? 'Update the vehicle information and ownership assignment.'
        : canAssignOwner
            ? 'Register a vehicle and associate it with a user.'
            : 'Register a vehicle by entering its information.';

    return (
        <div className="poms-create-vehicle-page">
            <header className="poms-create-vehicle-page__header">
                <div>
                    <h1 className="poms-create-vehicle-page__title">
                        {pageTitle}
                    </h1>

                    <p className="poms-create-vehicle-page__description">
                        {pageDescription}
                    </p>
                </div>
            </header>

            <main className="poms-create-vehicle-page__content">
                <section className="poms-create-vehicle-page__card">
                    {loading ? (
                        <div className="poms-create-vehicle-page__loading">
                            Loading vehicle information...
                        </div>
                    ) : loadError ? (
                        <div
                            className="poms-create-vehicle-page__error"
                            role="alert"
                        >
                            <p>{loadError}</p>

                            <div className="poms-create-vehicle-page__error-actions">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="poms-create-vehicle-page__secondary-button"
                                >
                                    Back to Vehicles
                                </button>

                                {isEditing && (
                                    <button
                                        type="button"
                                        onClick={loadVehicle}
                                        className="poms-create-vehicle-page__retry-button"
                                    >
                                        Retry
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <VehicleForm
                            vehicle={vehicle ?? undefined}
                            onSuccess={handleSaveVehicle}
                            onCancel={handleCancel}
                        />
                    )}
                </section>
            </main>
        </div>
    );
};

export default CreateVehiclePage;
