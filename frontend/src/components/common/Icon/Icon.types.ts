
import { SVGProps } from 'react';

export type IconName =
    | 'dashboard'
    | 'users'
    | 'user'
    | 'car'
    | 'parking'
    | 'clipboard'
    | 'reports'
    | 'settings'
    | 'search'
    | 'bell'
    | 'calendar'
    | 'shield'
    | 'menu'
    | 'close'
    | 'chevron-down'
    | 'chevron-right'
    | 'plus'
    | 'edit'
    | 'trash'
    | 'logout'
    | 'check'
    | 'alert-circle'
    | 'filter'
    | 'refresh';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface IconProps
    extends Omit<
        SVGProps<SVGSVGElement>,
        'name' | 'color' | 'width' | 'height'
    > {
    name: IconName;
    size?: IconSize | number;
    color?: string;
    strokeWidth?: number;
    title?: string;
}
