
import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import {
    Button,
    Input,
    FormField,
    Icon,
} from '../../components/common';

import userService from '../../services/user.service';
import { CreateUserRequest } from '../../models/create-user-request.model';

import './RegisterPage.css';

interface RegisterFormValues {
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    company_id: string;
    username: string;
    password: string;
    confirm_password: string;
}

const initialValues: RegisterFormValues = {
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    company_id: '',
    username: '',
    password: '',
    confirm_password: '',
};

const RegisterPage = () => {
    const navigate = useNavigate();

    const [values, setValues] = useState<RegisterFormValues>(initialValues);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [registered, setRegistered] = useState(false);

    const handleChange = (
        field: keyof RegisterFormValues,
        value: string
    ) => {
        setValues((current) => ({
            ...current,
            [field]: value,
        }));

        setError('');
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');

        if (values.password !== values.confirm_password) {
            setError('Your passwords do not match.');
            return;
        }

        const companyId = Number(values.company_id);

        if (
            !Number.isInteger(companyId) ||
            companyId <= 0
        ) {
            setError('Please enter a valid Company ID.');
            return;
        }

        const request: CreateUserRequest = {
            company_id: companyId,
            first_name: values.first_name.trim(),
            last_name: values.last_name.trim(),
            email: values.email.trim(),
            phone_number: values.phone_number.trim(),
            username: values.username.trim(),
            password: values.password,
        };

        try {
            setLoading(true);

            await userService.register(request);

            setRegistered(true);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                console.error('Registration API error:', {
                    status: err.response?.status,
                    data: err.response?.data,
                    message: err.message,
                    url: err.config?.url,
                    baseURL: err.config?.baseURL,
                });

                setError(
                    err.response?.data?.message ||
                    `Registration failed (${err.response?.status || 'Network Error'}).`
                );
            } else {
                console.error('Unexpected registration error:', err);
                setError(
                    'An unexpected error occurred while creating your account.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    if (registered) {
        return (
            <div className="poms-register">
                <div className="poms-register__card poms-register__success">
                    <div className="poms-register__success-icon">
                        <Icon name="check" size="xl" />
                    </div>

                    <h1>Account Created</h1>

                    <p>
                        Your account has been successfully created.
                        You can now sign in using your username and password.
                    </p>

                    <Button
                        type="button"
                        variant="primary"
                        size="lg"
                        onClick={() => navigate('/login')}
                    >
                        Continue to Login
                    </Button>

                    <footer className="poms-register__copyright">
                        <Link to="/privacy">
                            Privacy Policy
                        </Link>
                    </footer>
                </div>
            </div>
        );
    }

    return (
        <div className="poms-register">
            <div className="poms-register__card">
                <div className="poms-register__brand">
                    <div className="poms-register__logo">
                        <Icon name="parking" size={32} />
                    </div>

                    <div>
                        <h1>POMS</h1>
                        <span>Parking Operations Management</span>
                    </div>
                </div>

                <div className="poms-register__heading">
                    <h2>Create an Account</h2>
                    <p>
                        Register for an account to manage your parking
                        activity.
                    </p>
                </div>

                {error && (
                    <div className="poms-register__error" role="alert">
                        <Icon name="alert-circle" size="sm" />
                        <span>{error}</span>
                    </div>
                )}

                <form
                    className="poms-register__form"
                    onSubmit={handleSubmit}
                >
                    <section className="poms-register__section">
                        <div className="poms-register__section-heading">
                            <h3>Personal Information</h3>
                            <p>Tell us a little about yourself.</p>
                        </div>

                        <div className="poms-register__grid">
                            <FormField id="first-name" label="First Name" required>
                                <Input
                                    type="text"
                                    value={values.first_name}
                                    onChange={(event) =>
                                        handleChange('first_name', event.target.value)
                                    }
                                    placeholder="First name"
                                    autoComplete="given-name"
                                    required
                                    disabled={loading}
                                />
                            </FormField>

                            <FormField id="last-name" label="Last Name" required>
                                <Input
                                    type="text"
                                    value={values.last_name}
                                    onChange={(event) =>
                                        handleChange('last_name', event.target.value)
                                    }
                                    placeholder="Last name"
                                    autoComplete="family-name"
                                    required
                                    disabled={loading}
                                />
                            </FormField>

                            <FormField id="email" label="Email Address" required>
                                <Input
                                    type="email"
                                    value={values.email}
                                    onChange={(event) =>
                                        handleChange('email', event.target.value)
                                    }
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    disabled={loading}
                                />
                            </FormField>

                            <FormField id="phone-number" label="Phone Number" required>
                                <Input
                                    type="tel"
                                    value={values.phone_number}
                                    onChange={(event) =>
                                        handleChange('phone_number', event.target.value)
                                    }
                                    placeholder="Phone number"
                                    autoComplete="tel"
                                    required
                                    disabled={loading}
                                />
                            </FormField>

                            <FormField
                                id="company-id"
                                label="Company ID"
                                required
                            >
                                <Input
                                    type="number"
                                    value={values.company_id}
                                    onChange={(event) =>
                                        handleChange('company_id', event.target.value)
                                    }
                                    placeholder="Enter your Company ID"
                                    required
                                    disabled={loading}
                                />
                            </FormField>
                        </div>
                    </section>

                    <section className="poms-register__section">
                        <div className="poms-register__section-heading">
                            <h3>Account Credentials</h3>
                            <p>Choose your login information.</p>
                        </div>

                        <div className="poms-register__credentials">
                            <FormField id="username" label="Username" required>
                                <Input
                                    type="text"
                                    value={values.username}
                                    onChange={(event) =>
                                        handleChange('username', event.target.value)
                                    }
                                    placeholder="Choose a username"
                                    autoComplete="username"
                                    required
                                    disabled={loading}
                                />
                            </FormField>

                            <FormField id="password" label="Password" required>
                                <Input
                                    type="password"
                                    value={values.password}
                                    onChange={(event) =>
                                        handleChange('password', event.target.value)
                                    }
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    required
                                    disabled={loading}
                                />
                            </FormField>

                            <FormField id="confirm-password" label="Confirm Password" required>
                                <Input
                                    type="password"
                                    value={values.confirm_password}
                                    onChange={(event) =>
                                        handleChange('confirm_password', event.target.value)
                                    }
                                    placeholder="Re-enter your password"
                                    autoComplete="new-password"
                                    required
                                    disabled={loading}
                                />
                            </FormField>
                        </div>
                    </section>

                    <div className="poms-register__actions">
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            loading={loading}
                            disabled={loading}
                        >
                            Create Account
                        </Button>
                    </div>
                </form>

                <div className="poms-register__login">
                    <span>Already have an account?</span>
                    <Link to="/login">Sign in</Link>
                </div>

                <footer className="poms-register__copyright">
                    <Link to="/privacy" state={{ from: '/register' }}>
                        Privacy Policy
                    </Link>
                </footer>
            </div>
        </div>
    );
};

export default RegisterPage;
