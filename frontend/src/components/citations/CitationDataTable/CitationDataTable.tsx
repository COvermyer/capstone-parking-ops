
import './CitationDataTable.css';

export interface CitationTableRecord {
    citation_id: number;
    barcode: string;
    citation_status: string;
    citation_status_code: number;
    total_charge: number;
    appeal_status: string;
    offenses: {
        offense_code_id: number;
        offense_code: string;
        offense_name: string;
        charge: number;
    }[];
}

export interface CitationPagination {
    page: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

interface CitationDataTableProps {
    citations: CitationTableRecord[];
    pagination: CitationPagination | null;
    selectedCitationId?: number;
    loading?: boolean;
    onSelect: (citationId: number) => void;
    onPageChange: (page: number) => void;
}

const CitationDataTable = ({
    citations,
    pagination,
    selectedCitationId,
    loading = false,
    onSelect,
    onPageChange
}: CitationDataTableProps) => {
    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);

    const getOffenseSummary = (offenses: CitationTableRecord['offenses']) => {
        if (!offenses.length) return 'No offenses listed';

        if (offenses.length === 1) {
            return offenses[0].offense_name;
        }

        return `${offenses[0].offense_name} + ${offenses.length - 1} more`;
    };

    if (loading && citations.length === 0) {
        return (
            <div className="citation-table__state">
                Loading citations...
            </div>
        );
    }

    if (!loading && citations.length === 0) {
        return (
            <div className="citation-table__state">
                <h3>No citations found</h3>
                <p>Try adjusting your search criteria or filters.</p>
            </div>
        );
    }

    return (
        <div className="citation-table">
            <div className="citation-table__container">
                <table>
                    <thead>
                        <tr>
                            <th>Citation</th>
                            <th>Offense</th>
                            <th>Status</th>
                            <th>Appeal</th>
                            <th className="citation-table__amount">Total Charge</th>
                        </tr>
                    </thead>

                    <tbody>
                        {citations.map((citation) => {
                            const selected =
                                selectedCitationId === citation.citation_id;

                            return (
                                <tr
                                    key={citation.citation_id}
                                    className={selected ? 'is-selected' : ''}
                                    onClick={() => onSelect(citation.citation_id)}
                                    aria-selected={selected}
                                    tabIndex={0}
                                    onKeyDown={(event) => {
                                        if (
                                            event.key === 'Enter' ||
                                            event.key === ' '
                                        ) {
                                            event.preventDefault();
                                            onSelect(citation.citation_id);
                                        }
                                    }}
                                >
                                    <td>
                                        <div className="citation-table__primary">
                                            {citation.barcode}
                                        </div>
                                        <div className="citation-table__secondary">
                                            ID: {citation.citation_id}
                                        </div>
                                    </td>

                                    <td>
                                        <div className="citation-table__offense">
                                            {getOffenseSummary(citation.offenses)}
                                        </div>
                                        <div className="citation-table__secondary">
                                            {citation.offenses.length} offense(s)
                                        </div>
                                    </td>

                                    <td>
                                        <span
                                            className={`citation-table__status citation-table__status--${citation.citation_status.toLowerCase()}`}
                                        >
                                            {citation.citation_status}
                                        </span>
                                    </td>

                                    <td>{citation.appeal_status}</td>

                                    <td className="citation-table__amount">
                                        {formatCurrency(citation.total_charge)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {pagination && (
                <div className="citation-table__pagination">
                    <span>
                        Showing {citations.length === 0 ? 0 :
                            (pagination.page - 1) * pagination.pageSize + 1}
                        {' '}to{' '}
                        {Math.min(
                            pagination.page * pagination.pageSize,
                            pagination.totalRecords
                        )}
                        {' '}of {pagination.totalRecords} citations
                    </span>

                    <div className="citation-table__pagination-controls">
                        <button
                            type="button"
                            disabled={!pagination.hasPreviousPage || loading}
                            onClick={() => onPageChange(pagination.page - 1)}
                        >
                            Previous
                        </button>

                        <span>
                            Page {pagination.page} of {pagination.totalPages}
                        </span>

                        <button
                            type="button"
                            disabled={!pagination.hasNextPage || loading}
                            onClick={() => onPageChange(pagination.page + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CitationDataTable;
