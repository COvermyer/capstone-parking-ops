
import React from 'react';

import { StatusBadge } from '../../common';

import { UserSummaryCardProps } from './UserSummaryCard.types';

import './UserSummaryCard.css';

const getInitials = (firstName: string, lastName: string): string => {
    const firstInitial = firstName?.trim().charAt(0) || '';
    const lastInitial = lastName?.trim().charAt(0) || '';

    return `${firstInitial}${lastInitial}`.toUpperCase() || '?';
};

const getRoleVariant = (
    role: string
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' => {
    switch (role.toUpperCase()) {
        case 'USER':
            return 'info';

        case 'ADMIN':
            return 'warning';

        case 'SYSADMIN':
            return 'danger';

        default:
            return 'neutral';
    }
};

const UserSummaryCard: React.FC<UserSummaryCardProps> = ({ user }) => {
    const fullName = `${user.first_name} ${user.last_name}`.trim();

    const roles = user.roles ?? [];

    console.log('UserSummaryCard user:', user);
    console.log('Username:', user.username)

    return (
        <article className="poms-user-summary-card">
            <div className="poms-user-summary-card__header">
                <div className="poms-user-summary-card__identity">
                    <div
                        className="poms-user-summary-card__avatar"
                        aria-hidden="true"
                    >
                        {getInitials(user.first_name, user.last_name)}
                    </div>

                    <div className="poms-user-summary-card__name">
                        <h2>{fullName || 'Unknown User'}</h2>
                        <span>@{user.username} [{user.company_id}]</span>
                    </div>
                </div>
            </div>

            <div className="poms-user-summary-card__details">
                <div className="poms-user-summary-card__detail">
                    <span className="poms-user-summary-card__label">
                        Email Address
                    </span>

                    {user.email ? (
                        <a href={`mailto:${user.email}`}>
                            {user.email}
                        </a>
                    ) : (
                        <span className="poms-user-summary-card__empty">
                            Not provided
                        </span>
                    )}
                </div>

                <div className="poms-user-summary-card__detail">
                    <span className="poms-user-summary-card__label">
                        Cell Phone
                    </span>

                    {user.phone_number ? (
                        <a href={`tel:${user.phone_number}`}>
                            {user.phone_number}
                        </a>
                    ) : (
                        <span className="poms-user-summary-card__empty">
                            Not provided
                        </span>
                    )}
                </div>

                <div className="poms-user-summary-card__detail poms-user-summary-card__detail--roles">
                    <span className="poms-user-summary-card__label">
                        Account Roles
                    </span>

                    <div className="poms-user-summary-card__roles">
                        {roles.length > 0 ? (
                            roles.map((role) => (
                                <StatusBadge
                                    key={role}
                                    label={role}
                                    variant={getRoleVariant(role)}
                                />
                            ))
                        ) : (
                            <span className="poms-user-summary-card__empty">
                                No roles assigned
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
};

export default UserSummaryCard;
