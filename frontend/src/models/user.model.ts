
export interface User {
    user_id: number;
    company_id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_number?: string;
    created?: string;
    roles: string[];
}
