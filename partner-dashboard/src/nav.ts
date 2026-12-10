// Sidebar navigation, grouped as in the Figma frames.
import type { Permission } from './auth';

/** `permission`: hidden for roles without it (the API refuses them anyway). */
export type NavItem = { label: string; path: string; icon: string; badge?: number; permission?: Permission };
export type NavGroup = { label: string; items: NavItem[] };

export const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: 'nav-dashboard' },
      { label: 'Threat Intelligence', path: '/threats', icon: 'nav-threat', permission: 'threats.view' },
      { label: 'Reports & Cases', path: '/reports', icon: 'nav-reports', permission: 'reports.view' },
      { label: 'Geographic Insights', path: '/geography', icon: 'nav-geo' },
    ],
  },
  {
    label: 'Prevention',
    items: [
      { label: 'Safety Programs', path: '/programs', icon: 'nav-programs' },
      { label: 'Awareness Campaigns', path: '/campaigns/new', icon: 'nav-campaigns', permission: 'campaigns.manage' },
      { label: 'Resource Library', path: '/resources', icon: 'nav-library' },
    ],
  },
  {
    label: 'Organization',
    items: [
      { label: 'Organization Profile', path: '/organization', icon: 'nav-org' },
      { label: 'Team Members', path: '/team', icon: 'nav-team', permission: 'team.view' },
      { label: 'Activity & Audit Logs', path: '/audit', icon: 'nav-audit', permission: 'audit.view' },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Notifications', path: '/notifications', icon: 'nav-notifications', badge: 3 },
      { label: 'Settings', path: '/settings', icon: 'nav-settings' },
      { label: 'Help & Support', path: '/help', icon: 'nav-help' },
    ],
  },
];
