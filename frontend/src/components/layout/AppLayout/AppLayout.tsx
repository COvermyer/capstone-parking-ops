import { useState } from 'react';
import Sidebar from '../Sidebar';
import TopBar from '../TopBar';
import { AppLayoutProps } from './AppLayout.types';
import './AppLayout.css';

const AppLayout = ({
    children,
    navigation,
    title,
    subtitle,
    breadcrumbs,
    user,
    onLogout,
    actions,
    brandName,
    brandSubtitle,
    logo,
}: AppLayoutProps) => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleToggleSidebar = () => {
        if (window.matchMedia('(max-width: 767px)').matches) {
            setMobileOpen((current) => !current);
            return;
        }

        setCollapsed((current) => !current);
    };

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
                groups={navigation}
                collapsed={collapsed}
                mobileOpen={mobileOpen}
                onClose={handleCloseSidebar}
                brandName={brandName}
                brandSubtitle={brandSubtitle}
                logo={logo}
                user={user}
            />

            <div className="poms-app-layout__main">
                <TopBar
                    title={title}
                    subtitle={subtitle}
                    breadcrumbs={breadcrumbs}
                    collapsed={collapsed}
                    onToggleSidebar={handleToggleSidebar}
                    userName={user?.name}
                    userRole={user?.role}
                    onLogout={onLogout}
                    actions={actions}
                />

                <main className="poms-app-layout__content">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AppLayout;