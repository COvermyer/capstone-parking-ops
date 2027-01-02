
import { Icon } from '../components/common';
import { NavigationGroup } from '../components/layout/Sidebar/Sidebar.types';

export const APP_NAVIGATION: NavigationGroup[] = [
    {
        label: 'Overview',
        items: [
            {
                label: 'Dashboard',
                path: '/',
                icon: <Icon name="dashboard" />,
            },
            {
                label: 'My Citations',
                path: '/my-citations',
                icon: <Icon name="clipboard" />,
            },
        ],
    },
    {
        label: 'Administration',
        requiredRoles: ['ADMIN', 'SYSADMIN'],
        items: [
            {
                label: 'Users',
                path: '/users',
                icon: <Icon name="users" />,
            },
            {
                label: 'Citations',
                path: '/citations',
                icon: <Icon name="clipboard" />,
            },
            {
                label: 'Permits',
                path: '/permits',
                icon: <Icon name="parking" />,
            },
        ],
    },
    {
        label: 'Parking Management',
        items: [
            {
                label: 'Vehicles',
                path: '/vehicles',
                icon: <Icon name="car" />,
            },
            {
                label: 'Parking Lots',
                path: '/parking-lots',
                icon: <Icon name="parking" />,
            },
        ],
    },
    {
        label: 'Tests',
        items: [
            {
                label: 'Test Items',
                path: '/test/components',
                icon: <Icon name="settings" />,
            },
            {
                label: 'Create Vehicle Test Route',
                path: '/vehicles/create',
                icon: <Icon name="settings" />,
            },
        ],
    },
];
