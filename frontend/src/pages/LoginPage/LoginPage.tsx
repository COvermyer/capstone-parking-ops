
import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';
import { Button, Input, FormField, Icon } from '../../components/common';

import './LoginPage.css';

interface LocationState {
    from?: {
        pathname?: string;
    };
}

const LoginPage = () => {
    const { login, isAuthenticated } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const locationState = location.state as LocationState | null;
    const redirectPath = locationState?.from?.pathname || '/';

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError('');
        setLoading(true);

        try {
            await login(username.trim(), password);

            navigate(redirectPath, { replace: true });
        } catch (error: unknown) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'response' in error
            ) {
                const apiError = error as {
                    response?: {
                        data?: {
                            message?: string;
                        };
                    };
                };

                setError(
                    apiError.response?.data?.message ||
                    'Invalid username or password.'
                );
            } else {
                setError(
                    'Unable to connect to the server. Please try again.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="poms-login">
            <div className="poms-login__background" />

            <main className="poms-login__content">
                <section className="poms-login__card">

                    {/* Branding */}
                    <div className="poms-login__branding">
                        <div className="poms-login__logo">
                            <Icon
                                name="parking"
                                size={32}
                            />
                        </div>

                        <h1 className="poms-login__brand-name">
                            POMS
                        </h1>

                        <p className="poms-login__brand-subtitle">
                            Parking Operations Management System
                        </p>
                    </div>

                    {/* Login heading */}
                    <div className="poms-login__heading">
                        <h2>Welcome back</h2>
                        <p>
                            Sign in to access your account.
                        </p>
                    </div>

                    {/* Login form */}
                    <form
                        className="poms-login__form"
                        onSubmit={handleSubmit}
                    >
                        {error && (
                            <div
                                className="poms-login__error"
                                role="alert"
                            >
                                <Icon
                                    name="alert-circle"
                                    size={18}
                                />
                                <span>{error}</span>
                            </div>
                        )}

                        <FormField
                            id="username"
                            label="Username"
                            required
                        >
                            <Input
                                id="username"
                                name="username"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(event) =>
                                    setUsername(event.target.value)
                                }
                                autoComplete="username"
                                required
                                disabled={loading}
                            />
                        </FormField>

                        <FormField
                            id="password"
                            label="Password"
                            required
                        >
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                autoComplete="current-password"
                                required
                                disabled={loading}
                            />
                        </FormField>

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            loading={loading}
                            disabled={
                                loading ||
                                !username.trim() ||
                                !password
                            }
                        >
                            Sign In
                        </Button>
                    </form>

                    <div className="poms-login__register">
                        <span>Don't have an account?</span>
                        <Link to="/register">
                            Register here
                        </Link>
                    </div>

                    {/* Footer */}
                    <div className="poms-login__footer">
                        <span>
                            Authorized personnel only
                        </span>
                    </div>

                </section>

                <footer className="poms-login__copyright">
                    <span>
                        POMS · Parking Operations Management
                    </span>

                    <Link to="/privacy" state={{ from: '/login' }}>
                        Privacy Policy
                    </Link>
                </footer>
            </main>
        </div>
    );
};

export default LoginPage;
