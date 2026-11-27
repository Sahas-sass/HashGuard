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

export type TeamMember = {
  name: string;
  role: string;
  permissions: string;
  status: 'Active' | 'Invited';
  lastActive: string;
};

export const teamMembers: TeamMember[] = [
  { name: 'Dinithi N.', role: 'Program Coordinator', permissions: 'Campaigns, analytics', status: 'Active', lastActive: 'Now' },
  { name: 'Malith R.', role: 'Organization Admin', permissions: 'Full organization access', status: 'Active', lastActive: '1h ago' },
  { name: 'Ayesha K.', role: 'Response Liaison', permissions: 'Reports, threat insights', status: 'Active', lastActive: 'Yesterday' },
  { name: 'Tharindu P.', role: 'Education Officer', permissions: 'Programs, resources', status: 'Invited', lastActive: 'Not yet active' },
];

export type Notice = { icon: string; title: string; body: string; time: string; unread: boolean };

export const notifications: Notice[] = [
  { icon: 'pulse', title: 'New anonymized trend available', body: 'AI-manipulated content concerns met the monitoring threshold.', time: '10 min ago', unread: true },
  { icon: 'doc', title: 'Report status updated', body: 'A permitted report moved to external receipt confirmed.', time: '2h ago', unread: true },
  { icon: 'calendar', title: 'Awareness campaign scheduled', body: 'Safer Social Spaces begins on 25 November.', time: 'Yesterday', unread: false },
  { icon: 'chart', title: 'Monthly analytics report ready', body: 'Your anonymized November summary is ready to preview.', time: 'Yesterday', unread: false },
  { icon: 'users', title: 'Organization access request received', body: 'An administrator action is required.', time: '18 Nov', unread: false },
];
