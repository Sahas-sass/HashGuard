// Page registry: path -> page component.
import type { ReactElement } from 'react';

import { AuditLogs } from './AuditLogs';

export const pages: { path: string; element: ReactElement }[] = [
  { path: '/audit', element: <AuditLogs /> },
];
