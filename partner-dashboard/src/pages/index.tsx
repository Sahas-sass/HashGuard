// Page registry: path -> page component.
import type { ReactElement } from 'react';

import { AuditLogs } from './AuditLogs';
import { CreateCampaign } from './CreateCampaign';
import { Dashboard } from './Dashboard';
import { Geography } from './Geography';
import { Help } from './Help';
import { Library } from './Library';
import { Notifications } from './Notifications';
import { Organization } from './Organization';
import { Profile } from './Profile';
import { Programs } from './Programs';
import { Reports } from './Reports';
import { Settings } from './Settings';
import { Team } from './Team';
import { Threats } from './Threats';

export const pages: { path: string; element: ReactElement }[] = [
  { path: '/dashboard', element: <Dashboard /> },
  { path: '/threats', element: <Threats /> },
  { path: '/reports', element: <Reports /> },
  { path: '/geography', element: <Geography /> },
  { path: '/programs', element: <Programs /> },
  { path: '/campaigns/new', element: <CreateCampaign /> },
  { path: '/resources', element: <Library /> },
  { path: '/organization', element: <Organization /> },
  { path: '/team', element: <Team /> },
  { path: '/audit', element: <AuditLogs /> },
  { path: '/notifications', element: <Notifications /> },
  { path: '/settings', element: <Settings /> },
  { path: '/help', element: <Help /> },
  { path: '/profile', element: <Profile /> },
];
