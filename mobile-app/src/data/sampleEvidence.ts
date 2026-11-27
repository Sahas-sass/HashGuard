// Fictional sample data for the frontend prototype. No real people or cases.
import type { ChipTone } from '@/components/ui/Chip';

export type EvidenceType = 'message' | 'profile' | 'incident' | 'link';
export type EvidenceStatus = 'secured' | 'draft';

export type EvidenceRecord = {
  id: string;
  type: EvidenceType;
  title: string;
  date: string;
  fingerprint: 'Simulated' | 'Not started';
  status: EvidenceStatus;
  description: string;
};

export const evidenceTypes: { value: EvidenceType; label: string }[] = [
  { value: 'message', label: 'Message record' },
  { value: 'profile', label: 'Profile information' },
  { value: 'incident', label: 'Incident notes' },
  { value: 'link', label: 'Link or username' },
];

export const statusChip: Record<EvidenceStatus, { label: string; tone: ChipTone }> = {
  secured: { label: 'Secured', tone: 'success' },
  draft: { label: 'Draft', tone: 'warning' },
};

export const sampleEvidence: EvidenceRecord[] = [
  {
    id: 'HG-EV-1032',
    type: 'message',
    title: 'Message record',
    date: '18 Nov 2026',
    fingerprint: 'Simulated',
    status: 'secured',
    description: 'Repeated unwanted messages received from an unknown account.',
  },
  {
    id: 'HG-EV-1028',
    type: 'profile',
    title: 'Profile information',
    date: '15 Nov 2026',
    fingerprint: 'Not started',
    status: 'draft',
    description: 'Details of an impersonation profile, noted for reporting.',
  },
];

export type TimelineCategory = 'evidence' | 'reports' | 'updates';

export type TimelineEvent = {
  title: string;
  when: string;
  category: TimelineCategory;
};

export const timelineCategoryLabel: Record<TimelineCategory, string> = {
  evidence: 'Evidence',
  reports: 'Reports',
  updates: 'Updates',
};

export const sampleTimeline: TimelineEvent[] = [
  { title: 'Evidence record created', when: 'Today, 10:30 AM', category: 'evidence' },
  { title: 'Local fingerprint simulation completed', when: 'Today, 10:32 AM', category: 'evidence' },
  { title: 'Report prepared', when: 'Yesterday', category: 'reports' },
  { title: 'Reporting status updated', when: '15 November', category: 'updates' },
];
