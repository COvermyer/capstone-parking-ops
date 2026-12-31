
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
    CitationDataTable,
    CitationSummary
} from '../../components/citations';

import type {
    CitationTableRecord,
    CitationPagination,
    CitationSummaryData
} from '../../components/citations';

import citationService from '../../services/citation.service';

import '../CitationManagementPage/CitationManagementPage.css';

const PAGE_SIZE = 10;

type UserCitation = Awaited<
    ReturnType<typeof citationService.getMyCitations>
>[number];

const MyCitationsPage = () => {
    const [myCitations, setMyCitations] = useState<UserCitation[]>([]);
    const [page, setPage] = useState(1);

    const [selectedCitationId, setSelectedCitationId] =
        useState<number | undefined>();

    const [selectedCitation, setSelectedCitation] =
        useState<CitationSummaryData | null>(null);

    const [searchLoading, setSearchLoading] = useState(false);
    const [summaryLoading, setSummaryLoading] = useState(false);

    const [searchError, setSearchError] = useState<string | null>(null);
    const [summaryError, setSummaryError] = useState<string | null>(null);

    /**
     * Retrieves all citations associated with the authenticated user.
     */
    const loadMyCitations = useCallback(async () => {
        try {
            setSearchLoading(true);
            setSearchError(null);

            const citations = await citationService.getMyCitations();

            setMyCitations(citations);
            setPage(1);

        } catch (error) {
            console.error(
                '[MyCitationsPage] Failed to retrieve citations:',
                error
            );

            setMyCitations([]);
            setSearchError(
                'Unable to retrieve your citations. Please try again.'
            );

        } finally {
            setSearchLoading(false);
        }
    }, []);

    /**
     * Loads the user's citations when the page is opened.
     */
    useEffect(() => {
        loadMyCitations();
    }, [loadMyCitations]);

    /**
     * Calculates pagination metadata for the user's citations.
     */
    const pagination = useMemo<CitationPagination>(() => {
        const totalRecords = myCitations.length;
        const totalPages = Math.ceil(totalRecords / PAGE_SIZE);

        return {
            page,
            pageSize: PAGE_SIZE,
            totalRecords,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        };
    }, [myCitations.length, page]);

    /**
     * Converts the current page of citation responses into
     * the simplified records expected by CitationDataTable.
     */
    const citations = useMemo<CitationTableRecord[]>(() => {
        const startIndex = (page - 1) * PAGE_SIZE;

        return myCitations
            .slice(startIndex, startIndex + PAGE_SIZE)
            .map((citation) => ({
                citation_id: citation.citation_id,
                barcode: citation.barcode,
                citation_status: citation.citation_status,
                citation_status_code: citation.citation_status_code,
                total_charge: citation.total_charge,
                appeal_status: citation.appeal_status,
                offenses: citation.offenses.map((offense) => ({
                    offense_code_id: offense.offense_code_id,
                    offense_code: offense.offense_code,
                    offense_name: offense.offense_name,
                    charge: Number(offense.charge)
                }))
            }));
    }, [myCitations, page]);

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
                    '[MyCitationsPage] Failed to retrieve citation:',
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
     * Handles selecting a citation from the table.
     */
    const handleSelectCitation = (citationId: number) => {
        setSelectedCitationId(citationId);
    };

    /**
     * Handles pagination while clearing the selected citation.
     */
    const handlePageChange = (nextPage: number) => {
        setSelectedCitationId(undefined);
        setSelectedCitation(null);
        setPage(nextPage);
    };

    /**
     * Closes the selected citation summary.
     */
    const handleCloseSummary = () => {
        setSelectedCitationId(undefined);
        setSelectedCitation(null);
    };

    return (
        <div className="citation-management-page">
            <header className="citation-management__header">
                <div>
                    <h1>My Citations</h1>
                    <p>
                        Review your parking citations and their details.
                    </p>
                </div>
            </header>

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
                        <h2>Your Citations</h2>
                        <p>
                            Select a citation to view its details.
                        </p>
                    </div>

                    {!searchLoading && (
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
                />
            </section>

            {selectedCitationId !== undefined && (
                <section className="citation-management__summary">
                    <CitationSummary
                        citation={selectedCitation}
                        loading={summaryLoading}
                        error={summaryError}
                        onClose={handleCloseSummary}
                    />
                </section>
            )}
        </div>
    );
};

export default MyCitationsPage;
