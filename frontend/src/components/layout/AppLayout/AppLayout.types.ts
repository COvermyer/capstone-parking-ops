import { ReactNode } from 'react';
import {
    NavigationGroup,
    SidebarUser,
} from '../Sidebar/Sidebar.types';

export interface AppLayoutProps {
    children: ReactNode;
    navigation: NavigationGroup[];
    title?: string;
    subtitle?: string;
    breadcrumbs?: ReactNode;
    user?: SidebarUser;
    onLogout?: () => void;
    actions?: ReactNode;
    brandName?: string;
    brandSubtitle?: string;
    logo?: ReactNode;
}