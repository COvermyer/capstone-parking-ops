
import { AppLayout } from '../components/layout';
import type { NavigationGroup } from '../components/layout';
import './LayoutTest.css';

const navigation: NavigationGroup[] = [
    {
        label: 'General',
        items: [
            {
                label: 'Dashboard',
                path: '/layout-test',
                icon: '⌂',
                end: true,
            },
        ],
    },
    {
        label: 'Operations',
        items: [
            {
                label: 'Vehicles',
                path: '/vehicles',
                icon: '▣',
                badge: 24,
            },
            {
                label: 'Permits',
                path: '/permits',
                icon: '▤',
            },
            {
                label: 'Citations',
                path: '/citations',
                icon: '▧',
                badge: 8,
            },
            {
                label: 'Parking Areas',
                path: '/parking-areas',
                icon: '⌖',
            },
        ],
    },
    {
        label: 'Administration',
        items: [
            {
                label: 'Users',
                path: '/users',
                icon: '♙',
            },
            {
                label: 'Departments',
                path: '/departments',
                icon: '▥',
            },
            {
                label: 'Reports',
                path: '/reports',
                icon: '▦',
            },
        ],
    },
    {
        label: 'System',
        items: [
            {
                label: 'Settings',
                path: '/settings',
                icon: '⚙',
            },
        ],
    },
];

const metrics = [
    {
        label: 'Registered Vehicles',
        value: '2,481',
        change: '+12.5%',
        description: 'Compared to last month',
        status: 'positive',
    },
    {
        label: 'Active Permits',
        value: '1,842',
        change: '+8.2%',
        description: 'Compared to last month',
        status: 'positive',
    },
    {
        label: 'Open Citations',
        value: '126',
        change: '-4.3%',
        description: 'Compared to last month',
        status: 'positive',
    },
    {
        label: 'Pending Reviews',
        value: '18',
        change: '+3',
        description: 'Require attention',
        status: 'warning',
    },
];

const recentActivity = [
    {
        id: 'ACT-1048',
        description: 'New vehicle registered',
        user: 'John Smith',
        date: 'Dec 7, 2026',
        status: 'Completed',
    },
    {
        id: 'ACT-1047',
        description: 'Parking permit issued',
        user: 'Sarah Johnson',
        date: 'Dec 7, 2026',
        status: 'Completed',
    },
    {
        id: 'ACT-1046',
        description: 'Citation submitted',
        user: 'Michael Davis',
        date: 'Dec 6, 2026',
        status: 'Pending',
    },
    {
        id: 'ACT-1045',
        description: 'Vehicle information updated',
        user: 'Emily Wilson',
        date: 'Dec 6, 2026',
        status: 'Completed',
    },
    {
        id: 'ACT-1044',
        description: 'Permit renewal requested',
        user: 'Robert Brown',
        date: 'Dec 5, 2026',
        status: 'Under Review',
    },
];

const LayoutTest = () => {
    const handleLogout = () => {
        alert('Logout action triggered. Connect this to your authentication service.');
    };

    return (
        <AppLayout
            navigation={navigation}
            title="Dashboard"
            subtitle="Overview of parking operations"
            user={{
                name: 'Caleb Overmyer',
                role: 'System Administrator',
                initials: 'CO',
            }}
            brandName="POMS"
            brandSubtitle="Parking Operations Management"
            onLogout={handleLogout}
            actions={
                <button
                    type="button"
                    className="poms-layout-test__header-action"
                    onClick={() => alert('Notifications clicked')}
                >
                    <span aria-hidden="true">♧</span>
                    <span>Notifications</span>
                    <span className="poms-layout-test__notification-count">
                        3
                    </span>
                </button>
            }
        >
            <div className="poms-layout-test">
                <section className="poms-layout-test__welcome">
                    <div>
                        <h2>Welcome back, Caleb</h2>
                        <p>
                            Here is what is happening across your parking
                            operations today.
                        </p>
                    </div>

                    <div className="poms-layout-test__welcome-date">
                        Monday, December 7, 2026
                    </div>
                </section>

                <section className="poms-layout-test__metrics">
                    {metrics.map((metric) => (
                        <article
                            className="poms-layout-test__metric-card"
                            key={metric.label}
                        >
                            <span className="poms-layout-test__metric-label">
                                {metric.label}
                            </span>

                            <div className="poms-layout-test__metric-value">
                                {metric.value}
                            </div>

                            <div className="poms-layout-test__metric-footer">
                                <span
                                    className={`poms-layout-test__metric-change poms-layout-test__metric-change--${metric.status}`}
                                >
                                    {metric.change}
                                </span>

                                <span>{metric.description}</span>
                            </div>
                        </article>
                    ))}
                </section>

                <section className="poms-layout-test__content-grid">
                    <article className="poms-layout-test__panel">
                        <div className="poms-layout-test__panel-header">
                            <div>
                                <h3>Recent Activity</h3>
                                <p>Latest activity across the system</p>
                            </div>

                            <button
                                type="button"
                                className="poms-layout-test__text-button"
                            >
                                View all
                            </button>
                        </div>

                        <div className="poms-layout-test__table-wrapper">
                            <table className="poms-layout-test__table">
                                <thead>
                                    <tr>
                                        <th>Reference</th>
                                        <th>Activity</th>
                                        <th>User</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentActivity.map((activity) => (
                                        <tr key={activity.id}>
                                            <td className="poms-layout-test__reference">
                                                {activity.id}
                                            </td>
                                            <td>{activity.description}</td>
                                            <td>{activity.user}</td>
                                            <td>{activity.date}</td>
                                            <td>
                                                <span
                                                    className={`poms-layout-test__status poms-layout-test__status--${activity.status
                                                        .toLowerCase()
                                                        .replace(/\s+/g, '-')}`}
                                                >
                                                    {activity.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </article>

                    <article className="poms-layout-test__panel">
                        <div className="poms-layout-test__panel-header">
                            <div>
                                <h3>Operational Overview</h3>
                                <p>Current system activity</p>
                            </div>
                        </div>

                        <div className="poms-layout-test__overview-list">
                            <div className="poms-layout-test__overview-item">
                                <div>
                                    <strong>Vehicle Registrations</strong>
                                    <span>Today's registrations</span>
                                </div>
                                <strong>32</strong>
                            </div>

                            <div className="poms-layout-test__overview-item">
                                <div>
                                    <strong>Permits Issued</strong>
                                    <span>Today's issued permits</span>
                                </div>
                                <strong>18</strong>
                            </div>

                            <div className="poms-layout-test__overview-item">
                                <div>
                                    <strong>Citations Submitted</strong>
                                    <span>Today's citations</span>
                                </div>
                                <strong>14</strong>
                            </div>

                            <div className="poms-layout-test__overview-item">
                                <div>
                                    <strong>Pending Reviews</strong>
                                    <span>Awaiting administrator review</span>
                                </div>
                                <strong className="poms-layout-test__warning-text">
                                    18
                                </strong>
                            </div>
                        </div>
                    </article>
                </section>

                <section className="poms-layout-test__bottom-grid">
                    <article className="poms-layout-test__panel">
                        <div className="poms-layout-test__panel-header">
                            <div>
                                <h3>Quick Actions</h3>
                                <p>Common administrative tasks</p>
                            </div>
                        </div>

                        <div className="poms-layout-test__quick-actions">
                            <button type="button">+ Register Vehicle</button>
                            <button type="button">+ Issue Permit</button>
                            <button type="button">+ Create Citation</button>
                            <button type="button">Manage Users</button>
                        </div>
                    </article>

                    <article className="poms-layout-test__panel">
                        <div className="poms-layout-test__panel-header">
                            <div>
                                <h3>System Status</h3>
                                <p>Service availability</p>
                            </div>
                        </div>

                        <div className="poms-layout-test__system-status">
                            <div>
                                <span className="poms-layout-test__status-dot poms-layout-test__status-dot--online" />
                                <span>API Service</span>
                                <strong>Operational</strong>
                            </div>

                            <div>
                                <span className="poms-layout-test__status-dot poms-layout-test__status-dot--online" />
                                <span>Database</span>
                                <strong>Operational</strong>
                            </div>

                            <div>
                                <span className="poms-layout-test__status-dot poms-layout-test__status-dot--online" />
                                <span>Authentication</span>
                                <strong>Operational</strong>
                            </div>
                        </div>
                    </article>
                </section>

                <footer className="poms-layout-test__footer">
                    POMS Layout Test Environment
                    <span>Version 0.1.0</span>
                </footer>
            </div>
        </AppLayout>
    );
};

export default LayoutTest;
