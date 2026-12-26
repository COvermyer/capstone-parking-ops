
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
    allowedRoles?: string[];
}

const ProtectedRoute = ({
    allowedRoles,
}: ProtectedRouteProps) => {
    const {
        user,
        isAuthenticated,
        isLoading,
    } = useAuth();

    const location = useLocation();

    if (isLoading) {
        return <h1>Loading...</h1>;
    }

    if (!isAuthenticated || !user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    if (allowedRoles && allowedRoles.length > 0) {
        const hasAccess = allowedRoles.some(
            (role) =>
                user.roles.includes(role) ||
                user.roles.includes('SYSADMIN')
        );

        if (!hasAccess) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    return <Outlet />;
};

export default ProtectedRoute;
