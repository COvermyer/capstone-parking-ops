import './PermitDataTable.css';

import {
    DataTable,
    Pagination,
    StatusBadge,
} from '../../common';

import type {
    DataTableColumn,
} from '../../common/DataTable/DataTable.types';

import type {
    PermitAssignment,
} from '../../../models/permit-assignment.model';

import type {
    PermitDataTableProps,
} from './PermitDataTable.types';

const formatExpirationDate = (value: string | null): string => {
    if (!value) {
        return 'No Expiration';
    }

    const datePart = value.split('T')[0];
    const parts = datePart.split('-');

    if (parts.length !== 3) {
        return 'Invalid Date';
    }

    const [year, month, day] = parts;

    return `${month}/${day}/${year}`;
};

const getStatusVariant = (
    status: string
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' => {
    switch (status.toLowerCase()) {
        case 'active':
            return 'success';

        case 'lost':
        case 'stolen':
        case 'suspended':
            return 'warning';

        case 'revoked':
            return 'danger';

        case 'expired':
            return 'neutral';

        default:
            return 'info';
    }
};

const PermitDataTable = ({
    data,
    pagination,
    loading = false,
    error,
    selectedPermitId,
    onRowClick,
    onPageChange,
    onRetry,
}: PermitDataTableProps) => {

    const columns: DataTableColumn<PermitAssignment>[] = [
        {
            key: 'barcode',
            header: 'Permit',
            render: (permit) => (
                <div className="permit-table__permit">
                    <span className="permit-table__barcode">
                        {permit.barcode}
                    </span>

                    <span className="permit-table__secondary">
                        ID: {permit.permit_id}
                    </span>
                </div>
            ),
        },
        {
            key: 'vehicle',
            header: 'Vehicle',
            render: (permit) => (
                <div className="permit-table__vehicle">
                    <span className="permit-table__plate">
                        {permit.vehicle.state_abbreviation} /{' '}
                        {permit.vehicle.plate_number}
                    </span>

                    <span className="permit-table__secondary">
                        {permit.vehicle.year} {permit.vehicle.make}
                    </span>

                    <span className="permit-table__secondary">
                        {permit.vehicle.color}
                    </span>
                </div>
            ),
        },
        {
            key: 'user',
            header: 'Permit Holder',
            render: (permit) => (
                <div className="permit-table__holder">
                    <span className="permit-table__name">
                        {permit.user.first_name} {permit.user.last_name}
                    </span>

                    <span className="permit-table__secondary">
                        Company ID: {permit.user.company_id ?? 'N/A'}
                    </span>
                </div>
            ),
        },
        {
            key: 'lot',
            header: 'Parking Lot',
            render: (permit) => (
                <div className="permit-table__lot">
                    <span className="permit-table__lot-code">
                        {permit.lot.lot_code}
                    </span>

                    <span className="permit-table__secondary">
                        {permit.lot.lot_name}
                    </span>
                </div>
            ),
        },
        {
            key: 'permit_status',
            header: 'Status',
            render: (permit) => (
                <StatusBadge
                    label={permit.permit_status}
                    variant={getStatusVariant(permit.permit_status)}
                />
            ),
        },
        {
            key: 'expiration_date',
            header: 'Expiration',
            render: (permit) => (
                <span
                    className={
                        permit.expiration_date
                            ? 'permit-table__expiration'
                            : 'permit-table__no-expiration'
                    }
                >
                    {formatExpirationDate(permit.expiration_date)}
                </span>
            ),
        },
    ];

    return (
        <div className="permit-data-table">
            <DataTable<PermitAssignment>
                columns={columns}
                data={data}
                rowKey="permit_id"
                loading={loading}
                error={Boolean(error)}
                errorMessage={error || undefined}
                onRetry={onRetry}
                emptyMessage="No permit assignments match your search."
                onRowClick={onRowClick}
                isRowSelected={(permit) =>
                    permit.permit_id === selectedPermitId
                }
            />

            {!loading && !error && data.length > 0 && (
                <div className="permit-data-table__pagination">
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

export default PermitDataTable;