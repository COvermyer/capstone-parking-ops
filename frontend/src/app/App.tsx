import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider } from '../contexts/AuthContext';

import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import UserManagementPage from '../pages/UserManagementPage';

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
import CitationManagementPage from '../pages/CitationManagementPage';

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

                        

                        {/** Defines the Unauthorized page, in the event a user tries to access a resource they should not have access to */}
                        <Route
                            path="/unauthorized"
                            element={<Unauthorized />}
                        />

                        {/* Role-restricted routes - ADMIN ONLY */}
                        <Route
                            element={
                                <ProtectedRoute allowedRoles={['ADMIN']} />
                            }
                        >

                            {/* Search and manage users */}
                            <Route
                                path="/users"
                                element={<UserManagementPage />}
                            />

                            {/* Search and manage citations */}
                            <Route
                                path="/citations"
                                element={<CitationManagementPage />}
                            />

                            {/** Create a new user acct as an admin */}
                            <Route
                                path="/users/create"
                                element={<CreateUserPage />}
                            />

                            {/* View another users summary */}
                            <Route
                                path="/users/summary/:userId"
                                element={<UserSummaryPage />}
                            />
                        </Route>
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    </AuthProvider>
);

export default App;