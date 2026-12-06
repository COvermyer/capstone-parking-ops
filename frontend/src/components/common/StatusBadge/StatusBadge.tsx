
import React from 'react';

import { StatusBadgeProps } from './StatusBadge.types';
import './StatusBadge.css';

const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  variant = 'neutral',
  size = 'md',
  dot = false,
  className = '',
  ...props
}) => {
  const badgeClasses = [
    'poms-status-badge',
    `poms-status-badge--${variant}`,
    `poms-status-badge--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      {...props}
      className={badgeClasses}
    >
      {dot && (
        <span
          className="poms-status-badge__dot"
          aria-hidden="true"
        />
      )}

      <span className="poms-status-badge__label">
        {label}
      </span>
    </span>
  );
};

export default StatusBadge;
