// Fictional, anonymized demonstration data for the partner portal.
// No real people, cases or organizations. Counts are aggregates only.

export type AuditEvent = {
  event: string;
  role: string;
  timestamp: string;
  category: string;
  result: 'Success' | 'Blocked';
};

export const auditEvents: AuditEvent[] = [
  { event: 'Successful sign in', role: 'Program Coordinator', timestamp: '19 Nov, 09:14', category: 'Authentication', result: 'Success' },
  { event: 'Report status updated', role: 'Response Liaison', timestamp: '19 Nov, 08:52', category: 'Report workflow', result: 'Success' },
  { event: 'Analytics PDF exported', role: 'Program Coordinator', timestamp: '18 Nov, 16:40', category: 'Data export', result: 'Success' },
  { event: 'Member permissions changed', role: 'Organization Admin', timestamp: '18 Nov, 11:22', category: 'Access control', result: 'Success' },
  { event: 'Team invitation sent', role: 'Organization Admin', timestamp: '17 Nov, 14:06', category: 'Team management', result: 'Success' },
  { event: 'Invalid access attempt blocked', role: 'Viewer', timestamp: '16 Nov, 19:31', category: 'Access control', result: 'Blocked' },
];
