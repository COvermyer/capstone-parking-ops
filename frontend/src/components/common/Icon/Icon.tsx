
import React, { ReactNode } from 'react';

import { IconName, IconProps, IconSize } from './Icon.types';
import './Icon.css';

const ICON_SIZES: Record<IconSize, number> = {
    xs: 14,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
};


// Icon registry - full disclosure, I "borrowed" this from the internet. I don't know who the original author is, but I did make some modifications to it. 
// If you know who the original author is, please let me know so I can give them credit.
const ICONS: Record<IconName, ReactNode> = {
    dashboard: (
        <>
            <rect x="3" y="3" width="7" height="9" rx="1" />
            <rect x="14" y="3" width="7" height="5" rx="1" />
            <rect x="14" y="12" width="7" height="9" rx="1" />
            <rect x="3" y="16" width="7" height="5" rx="1" />
        </>
    ),

    users: (
        <>
            <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="10" cy="7" r="4" />
            <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </>
    ),

    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21a7 7 0 0 1 14 0" />
        </>
    ),

    car: (
        <>
            <path d="m5 17-1 3" />
            <path d="m19 17 1 3" />
            <path d="M5 17h14l1-7H4l1 7Z" />
            <path d="m6 10 2-5h8l2 5" />
            <path d="M5 13h2" />
            <path d="M17 13h2" />
        </>
    ),

    parking: (
        <>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M10 17V7h4a3 3 0 0 1 0 6h-4" />
        </>
    ),

    clipboard: (
        <>
            <rect x="5" y="4" width="14" height="17" rx="2" />
            <path d="M9 4V3h6v1" />
            <path d="M9 10h6" />
            <path d="M9 14h6" />
            <path d="M9 18h3" />
        </>
    ),

    reports: (
        <>
            <path d="M3 3v18h18" />
            <path d="m19 9-5 5-4-4-5 5" />
        </>
    ),

    settings: (
        <>
            <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
            <path d="m19.4 15 .1.1a2 2 0 0 1-2.8 2.8l-.1-.1a2 2 0 0 0-3.4 1.4v.3a2 2 0 0 1-4 0v-.2a2 2 0 0 0-3.4-1.5l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1A2 2 0 0 0 1.6 12h-.1a2 2 0 0 1 0-4h.2a2 2 0 0 0 1.4-3.4L3 4.5a2 2 0 0 1 2.8-2.8l.1.1a2 2 0 0 0 3.4-1.4V.3a2 2 0 0 1 4 0v.2a2 2 0 0 0 3.4 1.5l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a2 2 0 0 0 1.4 3.4h.2a2 2 0 0 1 0 4h-.2a2 2 0 0 0-1.4 3.4Z" />
        </>
    ),

    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
        </>
    ),

    bell: (
        <>
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
        </>
    ),

    calendar: (
        <>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4" />
            <path d="M8 3v4" />
            <path d="M3 10h18" />
        </>
    ),

    shield: (
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
    ),

    menu: (
        <>
            <path d="M4 6h16" />
            <path d="M4 12h16" />
            <path d="M4 18h16" />
        </>
    ),

    close: (
        <>
            <path d="m18 6-12 12" />
            <path d="m6 6 12 12" />
        </>
    ),

    'chevron-down': (
        <path d="m6 9 6 6 6-6" />
    ),

    'chevron-right': (
        <path d="m9 18 6-6-6-6" />
    ),

    plus: (
        <>
            <path d="M12 5v14" />
            <path d="M5 12h14" />
        </>
    ),

    edit: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </>
    ),

    trash: (
        <>
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="m19 6-1 14H6L5 6" />
            <path d="M10 11v5" />
            <path d="M14 11v5" />
        </>
    ),

    logout: (
        <>
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
        </>
    ),

    check: (
        <path d="m5 12 4 4L19 6" />
    ),

    'alert-circle': (
        <>
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
        </>
    ),

    filter: (
        <path d="M4 7h16M7 12h10m-7 5h4" />
    ),

    refresh: (
        <>
            <path d="M20 7v5h-5" />
            <path d="M4 17v-5h5" />
            <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12" />
            <path d="M18.4 15a7 7 0 0 1-11.6 2L4 12" />
        </>
    ),
};

const Icon = ({
    name,
    size = 'md',
    color = 'currentColor',
    strokeWidth = 1.8,
    title,
    className = '',
    ...rest
}: IconProps) => {
    const resolvedSize =
        typeof size === 'number' ? size : ICON_SIZES[size];

    return (
        <svg
            className={`poms-icon ${className}`.trim()}
            xmlns="http://www.w3.org/2000/svg"
            width={resolvedSize}
            height={resolvedSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            role={title ? 'img' : undefined}
            aria-hidden={title ? undefined : true}
            focusable="false"
            {...rest}
        >
            {title && <title>{title}</title>}
            {ICONS[name]}
        </svg>
    );
};

export default Icon;
