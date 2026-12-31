import { ReactNode } from 'react';

export interface NavigationItem {
    label: string;
    path: string;
    icon: ReactNode;
    end?: boolean;
    disabled?: boolean;
    badge?: string | number;
}

export interface NavigationGroup {
    label?: string;
    items: NavigationItem[];
    requiredRoles?: string[];
}

export interface SidebarUser {
    name: string;
    role?: string;
    roles?: string[];
    initials?: string;
}

export interface SidebarProps {
    groups: NavigationGroup[];
    collapsed: boolean;
    mobileOpen: boolean;
    onClose: () => void;
    brandName?: string;
    brandSubtitle?: string;
    logo?: ReactNode;
    user?: SidebarUser;
    onLogout?: () => void;
}