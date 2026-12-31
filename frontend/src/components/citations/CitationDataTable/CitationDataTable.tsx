
import './CitationDataTable.css';

import {
    DataTable,
    Pagination,
    StatusBadge,
} from '../../common';

import type {
    DataTableColumn,
} from '../../common/DataTable/DataTable.types';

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
    emptyMessage?: string;
}

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);

const getOffenseSummary = (
    offenses: CitationTableRecord['offenses']
): string => {
    if (!offenses.length) {
        return 'No offenses listed';
    }

    if (offenses.length === 1) {
        return offenses[0].offense_name;
    }

    return `${offenses[0].offense_name} + ${offenses.length - 1} more`;
};

const getStatusVariant = (
    status: string
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' => {
    switch (status.toUpperCase()) {
        case 'OPEN':
            return 'danger';

        case 'CLOSED':
            return 'success';

        case 'VOID':
            return 'neutral';

        case 'DISMISSED':
            return 'info';

        default:
            return 'neutral';
    }
};

const CitationDataTable = ({
    citations,
    pagination,
    selectedCitationId,
    loading = false,
    onSelect,
    onPageChange,
    emptyMessage = 'Nothing found...'
}: CitationDataTableProps) => {
    const columns: DataTableColumn<CitationTableRecord>[] = [
        {
            key: 'barcode',
            header: 'Citation',
            render: (citation) => (
                <div>
                    <div className="citation-table__primary">
                        {citation.barcode}
                    </div>

                    <div className="citation-table__secondary">
                        ID: {citation.citation_id}
                    </div>
                </div>
            ),
        },
        {
            key: 'offenses',
            header: 'Offense',
            render: (citation) => (
                <div>
                    <div className="citation-table__offense">
                        {getOffenseSummary(citation.offenses)}
                    </div>

                    <div className="citation-table__secondary">
                        {citation.offenses.length} offense(s)
                    </div>
                </div>
            ),
        },
        {
            key: 'citation_status',
            header: 'Status',
            render: (citation) => (
                <StatusBadge
                    label={citation.citation_status}
                    variant={getStatusVariant(citation.citation_status)}
                    dot
                />
            ),
        },
        {
            key: 'appeal_status',
            header: 'Appeal',
        },
        {
            key: 'total_charge',
            header: 'Total Charge',
            align: 'right',
            render: (citation) => (
                <span className="citation-table__amount">
                    {formatCurrency(citation.total_charge)}
                </span>
            ),
        },
    ];

    return (
        <div className="citation-data-table">
            <DataTable<CitationTableRecord>
                columns={columns}
                data={citations}
                rowKey="citation_id"
                loading={loading}
                emptyMessage={emptyMessage}
                onRowClick={(citation) =>
                    onSelect(citation.citation_id)
                }
                isRowSelected={(citation) =>
                    selectedCitationId === citation.citation_id
                }
            />

            {pagination && citations.length > 0 && (
                <div className="citation-data-table__pagination">
                    <Pagination
                        page={pagination.page}
                        pageSize={pagination.pageSize}
                        totalItems={pagination.totalRecords}
                        onPageChange={onPageChange}
                        showPageSize={false}
                    />
                </div>
            )}
        </div>
    );
};

export default CitationDataTable;
