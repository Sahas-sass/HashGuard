// Page registry: path -> page component.
import type { ReactElement } from 'react';

import { AuditLogs } from './AuditLogs';
import { Dashboard } from './Dashboard';
import { Help } from './Help';
import { Notifications } from './Notifications';
import { Organization } from './Organization';
import { Profile } from './Profile';
import { Settings } from './Settings';
import { Team } from './Team';

export const pages: { path: string; element: ReactElement }[] = [
  { path: '/dashboard', element: <Dashboard /> },
  { path: '/organization', element: <Organization /> },
  { path: '/team', element: <Team /> },
  { path: '/audit', element: <AuditLogs /> },
  { path: '/notifications', element: <Notifications /> },
  { path: '/settings', element: <Settings /> },
  { path: '/help', element: <Help /> },
  { path: '/profile', element: <Profile /> },
];
