import { ReactNode } from 'react';
import {
    NavigationGroup,
    SidebarUser,
} from '../Sidebar/Sidebar.types';

export interface AppLayoutProps {
    navigation: NavigationGroup[];
    user?: SidebarUser;
    onLogout?: () => void;
    actions?: ReactNode;
    brandName?: string;
    brandSubtitle?: string;
    logo?: ReactNode;
}