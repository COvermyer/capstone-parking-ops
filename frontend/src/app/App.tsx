
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider } from '../contexts/AuthContext';

import {
    LoginPage,
    RegisterPage,
    PrivacyPolicyPage,
    Unauthorized,
    CreateUserPage,
    UserSummaryPage,
    UserManagementPage,
    CitationManagementPage,
    MyCitationsPage,
    CreateCitationPage,
    VehicleManagementPage,
    CreateVehiclePage,
    ComponentTest,
    PermitManagementPage
} from '../pages';

import ProtectedRoute from '../components/ProtectedRoute';
import { AppLayout } from '../components/layout';

import '../styles/global.css';

const App = () => (
    <AuthProvider>
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />

                {/* Authenticated application */}
                <Route element={<AppLayout />}>
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/"
                            element={<UserSummaryPage />}
                        />

                        <Route
                            path="/vehicles"
                            element={<VehicleManagementPage />}
                        />

                        <Route
                            path="/vehicles/create"
                            element={<CreateVehiclePage />}
                        />

                        <Route
                            path="/vehicles/:vehicleId/edit"
                            element={<CreateVehiclePage />}
                        />

                        <Route
                            path="/my-citations"
                            element={<MyCitationsPage />}
                        />

                        <Route
                            path="/test/components"
                            element={<ComponentTest />}
                        />

                        <Route
                            path="/unauthorized"
                            element={<Unauthorized />}
                        />

                        {/* ADMIN-only routes */}
                        <Route
                            element={
                                <ProtectedRoute allowedRoles={['ADMIN']} />
                            }
                        >
                            <Route
                                path="/users"
                                element={<UserManagementPage />}
                            />

                            <Route
                                path="/users/create"
                                element={<CreateUserPage />}
                            />

                            <Route
                                path="/users/summary/:userId"
                                element={<UserSummaryPage />}
                            />
                        </Route>

                        {/* ADMIN and SYSADMIN routes */}
                        <Route
                            element={
                                <ProtectedRoute
                                    allowedRoles={['ADMIN', 'SYSADMIN']}
                                />
                            }
                        >
                            <Route
                                path="/citations"
                                element={<CitationManagementPage />}
                            />

                            <Route
                                path="/citations/create"
                                element={<CreateCitationPage />}
                            />

                            <Route
                                path="/permits"
                                element={<PermitManagementPage />}
                            />
                        </Route>
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    </AuthProvider>
);

export default App;
