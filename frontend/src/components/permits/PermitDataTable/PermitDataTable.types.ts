
import type {
    PermitAssignment,
    PermitAssignmentPagination,
} from '../../../models/permit-assignment.model';

export interface PermitDataTableProps {
    data: PermitAssignment[];
    pagination: PermitAssignmentPagination;
    loading?: boolean;
    error?: string;
    selectedPermitId?: number | null;
    onRowClick?: (permit: PermitAssignment) => void;
    onPageChange: (page: number) => void;
    onRetry?: () => void;
}
