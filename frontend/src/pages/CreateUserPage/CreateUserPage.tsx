import { useNavigate } from 'react-router-dom';

import {
    PageHeader,
    PageSection,
} from '../../components/layout';

import UserForm from '../../components/forms/UserForm';

import { SelectOption } from '../../components/common/Select/Select.types';
import { UserFormValues } from '../../components/forms/UserForm/UserForm.types';

import './CreateUserPage.css';

/**
 * Temporary role options.
 *
 * Replace these with roles retrieved from your RBAC API
 * when the role-management endpoint is available.
 */
const AVAILABLE_ROLES: SelectOption[] = [
    {
        label: 'Administrator',
        value: 'administrator',
    },
    {
        label: 'Supervisor',
        value: 'supervisor',
    },
    {
        label: 'Officer',
        value: 'officer',
    },
    {
        label: 'Dispatcher',
        value: 'dispatcher',
    },
];

const CreateUserPage = () => {
    const navigate = useNavigate();

    /**
     * Handles submission of the user form.
     *
     * Connect this to your user service/API when ready.
     */
    const handleSubmit = async (values: UserFormValues) => {
        try {
            console.log('Creating user:', values);

            /*
             * Example:
             *
             * await userService.createUser(values);
             *
             * navigate('/users');
             */

            navigate('/users');
        } catch (error) {
            console.error('Failed to create user:', error);
        }
    };

    const handleCancel = () => {
        navigate('/users');
    };

    return (
        <div className="poms-create-user-page">
            <PageHeader
                title="Create User"
                description="Add a new user to your organization."
            />

            <div className="poms-create-user-page__content">
                <div className="poms-create-user-page__main">
                    <div className="poms-create-user-page__card">
                        <UserForm
                            mode="create"
                            availableRoles={AVAILABLE_ROLES}
                            onSubmit={handleSubmit}
                            onCancel={handleCancel}
                        />
                    </div>
                </div>

                <aside className="poms-create-user-page__aside">
                    {/* Information cards */}
                </aside>
            </div>
        </div>
    );
};

export default CreateUserPage;