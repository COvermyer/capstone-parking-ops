
export interface IssuePermitFormValues {
    user_id: number;
    vehicle_id: number;
    lot_id: number;
    expiration_date?: string | null;
}

export interface IssuePermitFormProps {
    loading?: boolean;
    onSubmit: (values: IssuePermitFormValues) => Promise<void>;
    onCancel?: () => void;
}
