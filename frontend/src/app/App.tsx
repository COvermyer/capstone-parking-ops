import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider } from '../contexts/AuthContext';

import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import UserManagementPage from '../pages/UserManagementPage';
import CitationManagementPage from '../pages/CitationManagementPage';
import MyCitationsPage from '../pages/MyCitationsPage';
import CreateCitationPage from '../pages/CreateCitationPage';

import Unauthorized from '../pages/Unauthorized';

import ProtectedRoute from '../components/ProtectedRoute';
import { AppLayout } from '../components/layout';

import {
    ComponentTest,
    LayoutTest,
    PageLayoutTest,
} from '../pages';

import CreateUserPage from '../pages/CreateUserPage/CreateUserPage';
import UserSummaryPage from '../pages/UserSummaryPage';

import '../styles/global.css';

const App = () => (
    <AuthProvider>
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Authenticated application */}
                <Route element={<AppLayout />}>
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/"
                            element={<UserSummaryPage />}
                        />

                        <Route
                            path="/my-citations"
                            element={<MyCitationsPage />}
                        />

                        <Route
                            path="/test/layout"
                            element={<LayoutTest />}
                        />

                        <Route
                            path="/test/page-layout"
                            element={<PageLayoutTest />}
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
                        </Route>
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    </AuthProvider>
);

export default App;