import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    CitationSearch,
    CitationDataTable,
    CitationSummary
} from '../../components/citations';

import type {
    CitationSearchFilters,
    CitationTableRecord,
    CitationPagination,
    CitationSummaryData
} from '../../components/citations';

import { Button } from '../../components/common';

import { PageHeader } from '../../components/layout';

import citationService, {
    CitationSearchRequest
} from '../../services/citation.service';

import './CitationManagementPage.css';

const PAGE_SIZE = 10;

const CitationManagementPage = () => {
    const navigate = useNavigate();

    const [citations, setCitations] = useState<CitationTableRecord[]>([]);
    const [pagination, setPagination] =
        useState<CitationPagination | null>(null);

    const [searchFilters, setSearchFilters] =
        useState<CitationSearchRequest>({
            page: 1,
            pageSize: PAGE_SIZE
        });

    const [selectedCitationId, setSelectedCitationId] =
        useState<number | undefined>();

    const [selectedCitation, setSelectedCitation] =
        useState<CitationSummaryData | null>(null);

    const [searchLoading, setSearchLoading] = useState(false);
    const [summaryLoading, setSummaryLoading] = useState(false);

    const [searchError, setSearchError] = useState<string | null>(null);
    const [summaryError, setSummaryError] = useState<string | null>(null);

    /**
     * Retrieves paginated citation search results.
     */
    const loadCitations = useCallback(async (
        request: CitationSearchRequest
    ) => {
        try {
            setSearchLoading(true);
            setSearchError(null);

            const response = await citationService.searchCitations(request);

            setCitations(response.citations);
            setPagination(response.pagination);

        } catch (error) {
            console.error(
                '[CitationManagementPage] Failed to retrieve citations:',
                error
            );

            setCitations([]);
            setPagination(null);
            setSearchError(
                'Unable to retrieve citations. Please try again.'
            );

        } finally {
            setSearchLoading(false);
        }
    }, []);

    /**
     * Loads citation results whenever the search filters change.
     */
    useEffect(() => {
        loadCitations(searchFilters);
    }, [loadCitations, searchFilters]);

    /**
     * Retrieves the selected citation's full details.
     */
    useEffect(() => {
        if (selectedCitationId === undefined) {
            setSelectedCitation(null);
            setSummaryError(null);
            setSummaryLoading(false);
            return;
        }

        let cancelled = false;

        const loadCitationSummary = async () => {
            try {
                setSummaryLoading(true);
                setSummaryError(null);
                setSelectedCitation(null);

                const citation = await citationService.getCitationById(
                    selectedCitationId
                );

                if (!cancelled) {
                    setSelectedCitation(
                        citation as unknown as CitationSummaryData
                    );
                }

            } catch (error) {
                console.error(
                    '[CitationManagementPage] Failed to retrieve citation:',
                    error
                );

                if (!cancelled) {
                    setSummaryError(
                        'Unable to retrieve citation details. Please try again.'
                    );
                }

            } finally {
                if (!cancelled) {
                    setSummaryLoading(false);
                }
            }
        };

        loadCitationSummary();

        return () => {
            cancelled = true;
        };
    }, [selectedCitationId]);

    /**
     * Refreshes both the selected citation and paginated search results.
     *
     * Called after a successful citation management operation.
     * Preserves the active search filters and current page.
     */
    const handleRefreshSelectedCitation = useCallback(async () => {
        if (selectedCitationId === undefined) {
            return;
        }

        setSummaryLoading(true);
        setSummaryError(null);

        const refreshSummary = async () => {
            try {
                const citation = await citationService.getCitationById(
                    selectedCitationId
                );

                setSelectedCitation(
                    citation as unknown as CitationSummaryData
                );

            } catch (error) {
                console.error(
                    '[CitationManagementPage] Failed to refresh citation:',
                    error
                );

                setSummaryError(
                    'The citation was updated, but its details could not be refreshed.'
                );

            } finally {
                setSummaryLoading(false);
            }
        };

        await Promise.all([
            refreshSummary(),
            loadCitations(searchFilters)
        ]);

    }, [selectedCitationId, searchFilters, loadCitations]);

    /**
     * Handles a new citation search.
     *
     * Resets pagination and passes all selected filters
     * to the citation search service.
     */
    const handleSearch = (filters: CitationSearchFilters) => {
        const request: CitationSearchRequest = {
            page: 1,
            pageSize: PAGE_SIZE,
            search: filters.search.trim() || undefined,
            offense_code_id: filters.offense_code_id,
            citation_status_code: filters.citation_status_code
        };

        setSelectedCitationId(undefined);
        setSelectedCitation(null);

        setSearchFilters(request);
    };

    /**
     * Handles pagination while preserving active search filters.
     */
    const handlePageChange = (page: number) => {
        const request: CitationSearchRequest = {
            ...searchFilters,
            page
        };

        setSelectedCitationId(undefined);
        setSelectedCitation(null);

        setSearchFilters(request);
    };

    /**
     * Handles selecting a citation from the table.
     */
    const handleSelectCitation = (citationId: number) => {
        setSelectedCitationId(citationId);
    };

    /**
     * Closes the selected citation summary.
     */
    const handleCloseSummary = () => {
        setSelectedCitationId(undefined);
        setSelectedCitation(null);
    };

    /**
     * Navigates to the citation creation page.
     */
    const handleCreateCitation = () => {
        navigate('/citations/create');
    };

    return (
        <div className="citation-management-page">
            <PageHeader
                title="Citation Management"
                description="Search, review, and manage parking citations."
                actions={
                    <Button
                        type="button"
                        variant="primary"
                        onClick={handleCreateCitation}
                    >
                        <span
                            aria-hidden="true"
                            className="citation-management__button-icon"
                        >
                            +
                        </span>
                        Create Citation
                    </Button>
                }
            />

            <section className="citation-management__search">
                <CitationSearch
                    onSearch={handleSearch}
                    loading={searchLoading}
                />
            </section>

            {searchError && (
                <div
                    className="citation-management__error"
                    role="alert"
                >
                    {searchError}
                </div>
            )}

            <section className="citation-management__results">
                <div className="citation-management__section-header">
                    <div>
                        <h2>Search Results</h2>
                        <p>
                            Select a citation to view its details.
                        </p>
                    </div>

                    {pagination && (
                        <span className="citation-management__result-count">
                            {pagination.totalRecords} citation(s)
                        </span>
                    )}
                </div>

                <CitationDataTable
                    citations={citations}
                    pagination={pagination}
                    selectedCitationId={selectedCitationId}
                    loading={searchLoading}
                    onSelect={handleSelectCitation}
                    onPageChange={handlePageChange}
                    emptyMessage="Try adjusting your search criteria or filters."
                />
            </section>

            {selectedCitationId !== undefined && (
                <section className="citation-management__summary">
                    <CitationSummary
                        citation={selectedCitation}
                        loading={summaryLoading}
                        error={summaryError}
                        onClose={handleCloseSummary}
                        onCitationUpdated={handleRefreshSelectedCitation}
                    />
                </section>
            )}
        </div>
    );
};

export default CitationManagementPage;