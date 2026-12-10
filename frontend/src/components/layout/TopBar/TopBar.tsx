import { TopBarProps } from './TopBar.types';
import './TopBar.css';

const TopBar = ({
    title,
    subtitle,
    breadcrumbs,
    collapsed,
    onToggleSidebar,
    userName,
    userRole,
    onLogout,
    actions,
}: TopBarProps) => {
    return (
        <header className="poms-topbar">
            <div className="poms-topbar__left">
                <button
                    type="button"
                    className="poms-topbar__menu-button"
                    onClick={onToggleSidebar}
                    aria-label={
                        collapsed
                            ? 'Expand navigation'
                            : 'Collapse navigation'
                    }
                    aria-expanded={!collapsed}
                >
                    <span aria-hidden="true">&#9776;</span>
                </button>

                <div className="poms-topbar__heading">
                    {breadcrumbs && (
                        <div className="poms-topbar__breadcrumbs">
                            {breadcrumbs}
                        </div>
                    )}

                    {title && (
                        <h1 className="poms-topbar__title">{title}</h1>
                    )}

                    {subtitle && (
                        <p className="poms-topbar__subtitle">{subtitle}</p>
                    )}
                </div>
            </div>

            <div className="poms-topbar__right">
                {actions && (
                    <div className="poms-topbar__actions">
                        {actions}
                    </div>
                )}

                {(userName || onLogout) && (
                    <div className="poms-topbar__account">
                        <div className="poms-topbar__account-details">
                            {userName && (
                                <span className="poms-topbar__user-name">
                                    {userName}
                                </span>
                            )}

                            {userRole && (
                                <span className="poms-topbar__user-role">
                                    {userRole}
                                </span>
                            )}
                        </div>

                        {onLogout && (
                            <button
                                type="button"
                                className="poms-topbar__logout"
                                onClick={onLogout}
                                aria-label="Sign out"
                            >
                                Sign out
                            </button>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
};

export default TopBar;