import { SelectOption } from '../../common/Select/Select.types';

export type UserFormMode = 'create' | 'edit';

export interface UserFormValues {
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    company_id: string;
    roles: string[];
}

export type UserFormInitialValues = Partial<UserFormValues>;

export interface UserFormProps {
    mode: UserFormMode;
    initialValues?: UserFormInitialValues;
    availableRoles: SelectOption[];
    loading?: boolean;
    onSubmit: (values: UserFormValues) => void | Promise<void>;
    onCancel?: () => void;
}