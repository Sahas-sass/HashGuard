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

/* ---------- Dashboard ---------- */

export const novDays = Array.from({ length: 30 }, (_, i) => `${String(i + 1).padStart(2, '0')} Nov`);

// Smooth, rising demo curves (aggregated daily counts).
const wave = (base: number, rise: number, amp: number, phase: number) =>
  novDays.map((_, i) => Math.round(base + (rise * i) / 29 + amp * Math.sin(i / 3.2 + phase)));

export const trendSeries = [
  { name: 'Reports received', values: wave(14, 36, 4, 0) },
  { name: 'Reviewed', values: wave(9, 30, 3.5, 0.6) },
  { name: 'Resolved', values: wave(5, 26, 3, 1.1) },
];

export const concernCategories = [
  { label: 'Image-based abuse', value: 84 },
  { label: 'AI-manipulated content', value: 57 },
  { label: 'Online threats & blackmail', value: 46 },
  { label: 'Unauthorized sharing', value: 38 },
  { label: 'Suspicious interactions', value: 30 },
  { label: 'Other concerns', value: 16 },
];

export const platformDistribution = [
  { label: 'Messaging platforms', value: 112, pct: 41 },
  { label: 'Social media platforms', value: 87, pct: 32 },
  { label: 'Online communities', value: 46, pct: 17 },
  { label: 'Other digital channels', value: 26, pct: 10 },
];

export const partnerActivity = [
  { activity: 'Awareness campaign completed', category: 'Prevention', date: '19 Nov', team: 'SafeNet Education', status: 'Completed' },
  { activity: 'Monthly safety report generated', category: 'Analytics', date: '18 Nov', team: 'Insights Team', status: 'Ready' },
  { activity: 'Prevention resources updated', category: 'Resources', date: '17 Nov', team: 'Program Team', status: 'Published' },
  { activity: 'Aggregated trend report reviewed', category: 'Intelligence', date: '15 Nov', team: 'Response Unit', status: 'Reviewed' },
];

/* ---------- Threat intelligence ---------- */

export const weekDays = Array.from({ length: 28 }, (_, i) => `Week ${Math.floor(i / 7) + 1} · Day ${(i % 7) + 1}`);
export const weekTicks = ['Week 1 · Day 1', 'Week 2 · Day 1', 'Week 3 · Day 1', 'Week 4 · Day 7'];

const weekly = (base: number, rise: number, amp: number, phase: number) =>
  weekDays.map((_, i) => Math.round(base + (rise * i) / 27 + amp * Math.sin(i / 2.6 + phase)));

export const patternSeries = [
  { name: 'All pattern reports', values: weekly(14, 42, 4, 0.3) },
  { name: 'Emerging patterns', values: weekly(7, 22, 2.5, 1.2) },
];

export type ThreatPattern = {
  id: string;
  category: string;
  platform: string;
  first: string;
  last: string;
  reports: number;
  trend: 'Rising' | 'Stable' | 'Declining';
  status: 'Monitoring' | 'Emerging' | 'Observed';
};

export const threatPatterns: ThreatPattern[] = [
  { id: 'TP-1042', category: 'Repeated impersonation attempts', platform: 'Social platforms', first: '03 Nov', last: '29 Nov', reports: 46, trend: 'Rising', status: 'Monitoring' },
  { id: 'TP-1038', category: 'AI-manipulated content concerns', platform: 'Mixed channels', first: '28 Oct', last: '29 Nov', reports: 38, trend: 'Rising', status: 'Emerging' },
  { id: 'TP-1029', category: 'Suspicious messaging patterns', platform: 'Messaging', first: '12 Oct', last: '27 Nov', reports: 31, trend: 'Stable', status: 'Monitoring' },
  { id: 'TP-1017', category: 'Coordinated community sharing', platform: 'Online communities', first: '04 Oct', last: '24 Nov', reports: 19, trend: 'Declining', status: 'Observed' },
];

/* ---------- Reports & cases ---------- */

export type ReportStatus = 'Awaiting review' | 'In progress' | 'Receipt confirmed' | 'Awaiting response' | 'Resolved';

export type CaseRow = {
  ref: string;
  category: string;
  channel: string;
  received: string;
  status: ReportStatus;
  team: string;
  updated: string;
};

export const statusSummary = [
  { label: 'Awaiting Review', value: 18, tone: 'warning' },
  { label: 'In Progress', value: 12, tone: 'brand' },
  { label: 'Submitted', value: 27, tone: 'info' },
  { label: 'Awaiting External Response', value: 16, tone: 'danger' },
  { label: 'Resolved', value: 189, tone: 'success' },
] as const;

export const caseRows: CaseRow[] = [
  { ref: 'HG-24-0184', category: 'AI-manipulated content', channel: 'Mobile app', received: '19 Nov 2024', status: 'Awaiting review', team: 'Response Unit A', updated: '2h ago' },
  { ref: 'HG-24-0179', category: 'Unauthorized sharing', channel: 'Mobile app', received: '18 Nov 2024', status: 'In progress', team: 'Digital Safety Team', updated: '5h ago' },
  { ref: 'HG-24-0168', category: 'Online threats', channel: 'Partner referral', received: '17 Nov 2024', status: 'Receipt confirmed', team: 'Response Unit B', updated: 'Yesterday' },
  { ref: 'HG-24-0154', category: 'Image-based abuse', channel: 'Mobile app', received: '15 Nov 2024', status: 'Awaiting response', team: 'External liaison', updated: '2 days ago' },
  { ref: 'HG-24-0141', category: 'Suspicious interaction', channel: 'Mobile app', received: '13 Nov 2024', status: 'Resolved', team: 'Digital Safety Team', updated: '4 days ago' },
];

/* ---------- Geographic insights ---------- */

export type Region = {
  name: string;
  /** null = suppressed because the sample is below the privacy threshold. */
  reports: number | null;
  change: string;
  leading: string;
  categories: { label: string; value: number }[];
};

export const regions: Region[] = [
  {
    name: 'Western Province',
    reports: 82,
    change: '+8%',
    leading: 'Image-based abuse',
    categories: [
      { label: 'Image-based abuse', value: 22 },
      { label: 'AI-manipulated content', value: 18 },
      { label: 'Online threats & blackmail', value: 14 },
      { label: 'Unauthorized sharing', value: 10 },
    ],
  },
  {
    name: 'Central Province',
    reports: 41,
    change: '+3%',
    leading: 'Online threats & blackmail',
    categories: [
      { label: 'Online threats & blackmail', value: 12 },
      { label: 'Image-based abuse', value: 10 },
      { label: 'AI-manipulated content', value: 8 },
      { label: 'Unauthorized sharing', value: 6 },
    ],
  },
  {
    name: 'Southern Province',
    reports: 35,
    change: '−2%',
    leading: 'Unauthorized sharing',
    categories: [
      { label: 'Unauthorized sharing', value: 11 },
      { label: 'Image-based abuse', value: 9 },
      { label: 'Online threats & blackmail', value: 7 },
      { label: 'AI-manipulated content', value: 5 },
    ],
  },
  { name: 'Northern Province', reports: null, change: '', leading: '', categories: [] },
];

export const regionalSeries = [
  { name: 'Selected province', values: weekly(12, 40, 4, 0.1) },
  { name: 'National average', values: weekly(8, 22, 2.5, 0.9) },
];

/* ---------- Safety programs ---------- */

export const programSeries = [
  { name: 'Sessions held', values: weekly(13, 40, 4, 0.2) },
  { name: 'Modules completed', values: weekly(7, 24, 2.5, 1) },
];

export const upcomingCampaigns = [
  { day: '25', month: 'Nov', title: 'Safer Social Spaces', meta: 'Schools · English / Sinhala' },
  { day: '02', month: 'Dec', title: 'Know Your Reporting Options', meta: 'Parents · Tamil' },
  { day: '08', month: 'Dec', title: 'Digital Evidence Basics', meta: 'Teachers · English' },
];
