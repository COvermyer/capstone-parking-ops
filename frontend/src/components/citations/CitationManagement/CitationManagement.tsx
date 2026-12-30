
import { useState, FormEvent } from 'react';

import './CitationManagement.css';

import { useAuth } from '../../../contexts/AuthContext';
import citationService from '../../../services/citation.service';

import { CreateCitationCommentRequest } from '../../../models/citation-comment.model';

interface CitationManagementProps {
    citationId: number;
    onCitationUpdated: () => Promise<void> | void;
}

const CitationManagement = ({
    citationId,
    onCitationUpdated
}: CitationManagementProps) => {
    const { user } = useAuth();

    const canManageCitations =
        user?.roles.some(role =>
            ['ADMIN', 'SYSADMIN'].includes(role)
        ) ?? false;

    const [isExpanded, setIsExpanded] = useState(false);
    const [message, setMessage] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    if (!canManageCitations) {
        return null;
    }

    const handleAddComment = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage) {
            setError('Please enter a comment.');
            return;
        }

        const request: CreateCitationCommentRequest = {
            citation_id: citationId,
            is_public: isPublic,
            message: trimmedMessage
        };

        setIsSubmitting(true);
        setError(null);
        setSuccess(null);

        try {
            await citationService.createCitationComment(request);

            await onCitationUpdated();

            setMessage('');
            setIsPublic(false);
            setSuccess('Comment added successfully.');
        } catch (err) {
            const responseMessage = (
                err as {
                    response?: {
                        data?: {
                            message?: string;
                        };
                    };
                }
            )?.response?.data?.message;

            setError(
                responseMessage ||
                'Unable to add comment. Please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="citation-management">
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
                    <div className="citation-management__section">
                        <h3>Add Comment</h3>

                        <form onSubmit={handleAddComment}>
                            <div className="citation-management__field">
                                <label htmlFor="citation-comment">
                                    Comment
                                </label>

                                <textarea
                                    id="citation-comment"
                                    value={message}
                                    onChange={(event) =>
                                        setMessage(event.target.value)
                                    }
                                    placeholder="Enter a comment..."
                                    rows={4}
                                    required
                                    disabled={isSubmitting}
                                />
                            </div>

                            <div className="citation-management__field">
                                <label htmlFor="citation-comment-visibility">
                                    Visibility
                                </label>

                                <select
                                    id="citation-comment-visibility"
                                    value={isPublic ? 'public' : 'private'}
                                    onChange={(event) =>
                                        setIsPublic(
                                            event.target.value === 'public'
                                        )
                                    }
                                    disabled={isSubmitting}
                                >
                                    <option value="private">
                                        Private
                                    </option>

                                    <option value="public">
                                        Public
                                    </option>
                                </select>

                                <span className="citation-management__hint">
                                    Private comments are intended for
                                    administrative use. Public comments
                                    are visible to the citation recipient.
                                </span>
                            </div>

                            {error && (
                                <p className="citation-management__message citation-management__message--error">
                                    {error}
                                </p>
                            )}

                            {success && (
                                <p className="citation-management__message citation-management__message--success">
                                    {success}
                                </p>
                            )}

                            <div className="citation-management__actions">
                                <button
                                    type="submit"
                                    disabled={
                                        isSubmitting ||
                                        !message.trim()
                                    }
                                >
                                    {isSubmitting
                                        ? 'Adding Comment...'
                                        : 'Add Comment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
};

export default CitationManagement;
