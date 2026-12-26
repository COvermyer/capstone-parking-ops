
import { FormEvent, useEffect, useState } from 'react';

import { Button, Input, FormField, MultiSelect } from '../../common';

import {
    UserFormProps,
    UserFormValues,
} from './UserForm.types';

import './UserForm.css';

const EMPTY_VALUES: UserFormValues = {
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    company_id: '',
    roles: [],
};

const UserForm = ({
    mode,
    initialValues,
    availableRoles,
    loading = false,
    onSubmit,
    onCancel,
}: UserFormProps) => {
    const [values, setValues] = useState<UserFormValues>({
        ...EMPTY_VALUES,
        ...initialValues,
        roles: initialValues?.roles ?? [],
    });

    const [roleError, setRoleError] = useState('');

    useEffect(() => {
        setValues({
            ...EMPTY_VALUES,
            ...initialValues,
            roles: initialValues?.roles ?? [],
        });

        setRoleError('');
    }, [mode, initialValues]);

    const isCreateMode = mode === 'create';

    const handleChange = (
        field: keyof UserFormValues,
        value: string | string[],
    ) => {
        setValues((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (loading) return;

        const form = event.currentTarget;

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        if (values.roles.length === 0) {
            setRoleError('Select at least one role to continue.');
            return;
        }

        setRoleError('');

        await onSubmit({
            ...values,
            first_name: values.first_name.trim(),
            last_name: values.last_name.trim(),
            username: values.username.trim(),
            email: values.email.trim(),
            company_id: values.company_id.trim(),
        });
    };

    return (
        <form
            className="poms-user-form"
            onSubmit={handleSubmit}
        >
            {/* Personal Information */}
            <section className="poms-user-form__section">
                <div className="poms-user-form__section-header">
                    <h3 className="poms-user-form__section-title">
                        Personal Information
                    </h3>

                    <p className="poms-user-form__section-description">
                        Basic contact information for this user.
                    </p>
                </div>

                <div className="poms-user-form__grid">
                    <FormField
                        id="first_name"
                        label="First Name"
                        required
                    >
                        <Input
                            id="first_name"
                            name="first_name"
                            value={values.first_name}
                            onChange={(event) =>
                                handleChange('first_name', event.target.value)
                            }
                            placeholder="Enter first name"
                            autoComplete="given-name"
                            required
                            disabled={loading}
                            fullWidth
                        />
                    </FormField>

                    <FormField
                        id="last_name"
                        label="Last Name"
                        required
                    >
                        <Input
                            id="last_name"
                            name="last_name"
                            value={values.last_name}
                            onChange={(event) =>
                                handleChange('last_name', event.target.value)
                            }
                            placeholder="Enter last name"
                            autoComplete="family-name"
                            required
                            disabled={loading}
                            fullWidth
                        />
                    </FormField>

                    <div className="poms-user-form__field--full">
                        <FormField
                            id="email"
                            label="Email Address"
                            required
                        >
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={values.email}
                                onChange={(event) =>
                                    handleChange('email', event.target.value)
                                }
                                placeholder="user@example.com"
                                autoComplete="email"
                                required
                                disabled={loading}
                                fullWidth
                            />
                        </FormField>
                    </div>
                </div>
            </section>

            {/* Account Information */}
            <section className="poms-user-form__section">
                <div className="poms-user-form__section-header">
                    <h3 className="poms-user-form__section-title">
                        Account Information
                    </h3>

                    <p className="poms-user-form__section-description">
                        Identifiers used to access and identify the account.
                    </p>
                </div>

                <div className="poms-user-form__grid">
                    <FormField
                        id="username"
                        label="Username"
                        required
                    >
                        <Input
                            id="username"
                            name="username"
                            value={values.username}
                            onChange={(event) =>
                                handleChange('username', event.target.value)
                            }
                            placeholder="Enter username"
                            autoComplete="username"
                            required
                            disabled={loading}
                            fullWidth
                        />
                    </FormField>

                    <FormField
                        id="company_id"
                        label="Company ID"
                        required
                        description="Employee or student identifier assigned by the organization."
                    >
                        <Input
                            id="company_id"
                            name="company_id"
                            value={values.company_id}
                            onChange={(event) =>
                                handleChange('company_id', event.target.value)
                            }
                            placeholder="Enter company ID"
                            required
                            disabled={loading}
                            fullWidth
                        />
                    </FormField>
                </div>
            </section>

            {/* Roles and Permissions */}
            <section className="poms-user-form__section poms-user-form__section--roles">
                <div className="poms-user-form__section-header">
                    <h3 className="poms-user-form__section-title">
                        Roles and Permissions
                    </h3>

                    <p className="poms-user-form__section-description">
                        Assign the roles that determine this user's
                        access to POMS features and operations.
                    </p>
                </div>

                <div className="poms-user-form__roles-field">
                    <FormField
                        id="roles"
                        label="Assigned Roles"
                        required
                        description="Multiple roles can be assigned to a user."
                        error={roleError}
                    >
                        <MultiSelect
                            name="roles"
                            options={availableRoles}
                            value={values.roles}
                            onChange={(selectedRoles) => {
                                handleChange('roles', selectedRoles);
                                setRoleError('');
                            }}
                            placeholder="Select one or more roles"
                            searchPlaceholder="Search available roles..."
                            noOptionsMessage="No roles available"
                            searchable
                            clearable
                            disabled={loading}
                            invalid={Boolean(roleError)}
                            fullWidth
                        />
                    </FormField>
                </div>
            </section>

            {/* Form Actions */}
            <div className="poms-user-form__actions">
                {onCancel && (
                    <Button
                        type="button"
                        variant="outline"
                        size="md"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                )}
            
                <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    loading={loading}
                >
                    {isCreateMode ? 'Create User' : 'Save Changes'}
                </Button>
            </div>
        </form>
    );
};

export default UserForm;
