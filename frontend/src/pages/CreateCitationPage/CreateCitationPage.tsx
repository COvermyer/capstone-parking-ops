import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import CitationForm from '../../components/forms/CitationForm/CitationForm';

import {
    CitationFormValues
} from '../../components/forms/CitationForm/CitationForm.types';

import citationService from '../../services/citation.service';

import {
    CreateCitationRequest
} from '../../models/citation.model';

import './CreateCitationPage.css';

const CreateCitationPage = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleCreateCitation = async (
        values: CitationFormValues
    ) => {
        if (loading) return;

        setLoading(true);
        setError('');

        try {
            const request: CreateCitationRequest = {
                citation_status_code: values.citation_status_code,
                vehicle_id: values.vehicle_id,
                user_id: values.user_id,
                location_id: 1,
                offense_code_ids: values.offense_code_ids,
                comments: values.comments?.map((comment) => ({
                    is_public: comment.is_public,
                    message: comment.message,
                })),
            };

            await citationService.createCitation(request);

            navigate('/citations');
        } catch (err) {
            console.error('Failed to create citation:', err);

            setError(
                'Unable to create the citation. Please review the information and try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        navigate('/citations');
    };

    return (
        <div className="poms-create-citation-page">
            <header className="poms-create-citation-page__header">
                <div>
                    <h1 className="poms-create-citation-page__title">
                        Create Citation
                    </h1>

                    <p className="poms-create-citation-page__description">
                        Create a new parking citation by selecting a vehicle
                        and assigning one or more offenses.
                    </p>
                </div>
            </header>

            <main className="poms-create-citation-page__content">
                <section className="poms-create-citation-page__card">
                    {error && (
                        <div
                            className="poms-create-citation-page__error"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    <CitationForm
                        loading={loading}
                        onSubmit={handleCreateCitation}
                        onCancel={handleCancel}
                    />
                </section>
            </main>
        </div>
    );
};

export default CreateCitationPage;