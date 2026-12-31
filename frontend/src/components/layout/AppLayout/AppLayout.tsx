
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from '../Sidebar';
import TopBar from '../TopBar';
import PageContainer from '../PageContainer';
import { Icon } from '../../common';

import { useAuth } from '../../../contexts/AuthContext';
import { APP_CONFIG } from '../../../config/app.config';
import { APP_NAVIGATION } from '../../../config/navigation.config';

import './AppLayout.css';

const AppLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const { user, logout } = useAuth();

    // Convert authenticated user into the Sidebar display model.
    const sidebarUser = user
        ? {
            name: `${user.first_name} ${user.last_name}`,
            role: user.roles?.[0],
            roles: user.roles ?? [],
            initials: `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`,
        }
        : undefined;

    // Toggle desktop collapse or mobile sidebar visibility.
    const handleToggleSidebar = () => {
        if (window.matchMedia('(max-width: 767px)').matches) {
            setMobileOpen((current) => !current);
            return;
        }

        setCollapsed((current) => !current);
    };

    // Close the mobile sidebar.
    const handleCloseSidebar = () => {
        setMobileOpen(false);
    };

    return (
        <div
            className={[
                'poms-app-layout',
                collapsed ? 'poms-app-layout--collapsed' : '',
            ]
                .filter(Boolean)
                .join(' ')}
        >
            <Sidebar
                groups={APP_NAVIGATION}
                collapsed={collapsed}
                mobileOpen={mobileOpen}
                onClose={handleCloseSidebar}
                brandName={APP_CONFIG.brandName}
                brandSubtitle={APP_CONFIG.brandSubtitle}
                logo={<Icon name="car" size="md" />}
                user={sidebarUser}
            />

            <div className="poms-app-layout__main">
                <TopBar
                    collapsed={collapsed}
                    onToggleSidebar={handleToggleSidebar}
                    userName={user?.first_name}
                    userRole={user?.roles?.[0]}
                    onLogout={logout}
                />

                <main className="poms-app-layout__content">
                    <PageContainer>
                        <Outlet />
                    </PageContainer>
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
