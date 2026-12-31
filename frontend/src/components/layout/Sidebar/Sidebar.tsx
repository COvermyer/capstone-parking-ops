import { NavLink } from 'react-router-dom';
import { SidebarProps } from './Sidebar.types';
import './Sidebar.css';

const Sidebar = ({
    groups,
    collapsed,
    mobileOpen,
    onClose,
    brandName = 'POMS',
    brandSubtitle = 'Parking Operations Management',
    logo,
    user,
    onLogout,
}: SidebarProps) => {
    const getInitials = (name: string): string => {
        return name
            .trim()
            .split(/\s+/)
            .map((part) => part.charAt(0))
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    // Use the roles array when available, falling back to the
    // single role property for compatibility with existing callers.
    const userRoles = user?.roles ?? (user?.role ? [user.role] : []);

    // Filter navigation groups based on their required roles.
    const visibleGroups = groups.filter((group) => {
        if (!group.requiredRoles?.length) {
            return true;
        }

        return group.requiredRoles.some((role) =>
            userRoles.includes(role)
        );
    });

    return (
        <>
            <div
                className={`poms-sidebar-backdrop ${
                    mobileOpen ? 'poms-sidebar-backdrop--visible' : ''
                }`}
                onClick={onClose}
                aria-hidden="true"
            />

            <aside
                className={[
                    'poms-sidebar',
                    collapsed ? 'poms-sidebar--collapsed' : '',
                    mobileOpen ? 'poms-sidebar--mobile-open' : '',
                ]
                    .filter(Boolean)
                    .join(' ')}
                aria-label="Main navigation"
            >
                <div className="poms-sidebar__brand">
                    <div className="poms-sidebar__logo">
                        {logo ?? <span>{brandName.charAt(0)}</span>}
                    </div>

                    <div className="poms-sidebar__brand-text">
                        <span className="poms-sidebar__brand-name">
                            {brandName}
                        </span>

                        <span className="poms-sidebar__brand-subtitle">
                            {brandSubtitle}
                        </span>
                    </div>

                    <button
                        type="button"
                        className="poms-sidebar__mobile-close"
                        onClick={onClose}
                        aria-label="Close navigation"
                    >
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>

                <nav className="poms-sidebar__navigation">
                    {visibleGroups.map((group, groupIndex) => (
                        <div
                            className="poms-sidebar__group"
                            key={`${group.label ?? 'navigation'}-${groupIndex}`}
                        >
                            {group.label && (
                                <div className="poms-sidebar__group-label">
                                    {group.label}
                                </div>
                            )}

                            {group.items.map((item) => {
                                if (item.disabled) {
                                    return (
                                        <div
                                            key={item.path}
                                            className="poms-sidebar__item poms-sidebar__item--disabled"
                                            title={
                                                collapsed
                                                    ? item.label
                                                    : undefined
                                            }
                                            aria-disabled="true"
                                        >
                                            <span className="poms-sidebar__item-icon">
                                                {item.icon}
                                            </span>

                                            <span className="poms-sidebar__item-label">
                                                {item.label}
                                            </span>
                                        </div>
                                    );
                                }

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        end={item.end}
                                        onClick={onClose}
                                        title={
                                            collapsed
                                                ? item.label
                                                : undefined
                                        }
                                        className={({ isActive }) =>
                                            [
                                                'poms-sidebar__item',
                                                isActive
                                                    ? 'poms-sidebar__item--active'
                                                    : '',
                                            ]
                                                .filter(Boolean)
                                                .join(' ')
                                        }
                                    >
                                        <span className="poms-sidebar__item-icon">
                                            {item.icon}
                                        </span>

                                        <span className="poms-sidebar__item-label">
                                            {item.label}
                                        </span>

                                        {item.badge !== undefined && (
                                            <span className="poms-sidebar__item-badge">
                                                {item.badge}
                                            </span>
                                        )}
                                    </NavLink>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {user && (
                    <div className="poms-sidebar__footer">
                        <div className="poms-sidebar__user">
                            <div className="poms-sidebar__avatar">
                                {user.initials ?? getInitials(user.name)}
                            </div>

                            <div className="poms-sidebar__user-details">
                                <span className="poms-sidebar__user-name">
                                    {user.name}
                                </span>

                                {user.role && (
                                    <span className="poms-sidebar__user-role">
                                        {user.role}
                                    </span>
                                )}
                            </div>
                        </div>

                        {onLogout && (
                            <button
                                type="button"
                                className="poms-sidebar__logout"
                                onClick={onLogout}
                                title={
                                    collapsed ? 'Sign out' : undefined
                                }
                            >
                                <span aria-hidden="true">↪</span>

                                <span className="poms-sidebar__item-label">
                                    Sign out
                                </span>
                            </button>
                        )}
                    </div>
                )}
            </aside>
        </>
    );
};

export default Sidebar;