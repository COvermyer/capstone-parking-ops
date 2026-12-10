import { ReactNode } from 'react';

export interface TopBarProps {
    title?: string;
    subtitle?: string;
    breadcrumbs?: ReactNode;
    collapsed: boolean;
    onToggleSidebar: () => void;
    userName?: string;
    userRole?: string;
    onLogout?: () => void;
    actions?: ReactNode;
}