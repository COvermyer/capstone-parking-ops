import { VehicleResponse } from '../../../models/vehicle.model';

export interface CitationFormComment {
    is_public: boolean;
    message: string;
}

export interface CitationFormValues {
    citation_status_code: number;
    vehicle_id: number;
    user_id?: number;
    location_id: number;
    offense_code_ids: number[];
    comments?: CitationFormComment[];
}

export interface CitationFormProps {
    loading?: boolean;
    onSubmit: (values: CitationFormValues) => void | Promise<void>;
    onCancel?: () => void;
}