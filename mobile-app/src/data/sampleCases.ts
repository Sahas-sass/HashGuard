// Fictional sample data for the frontend prototype. No real people or cases.
import type { ChipTone } from '@/components/ui/Chip';

export type CaseStatus = 'ready' | 'awaiting' | 'resolved';

export type SafetyCase = {
  id: string;
  title: string;
  created: string;
  status: CaseStatus;
  summary: string;
  evidenceIds: string[];
};

export const caseStatusChip: Record<CaseStatus, { label: string; tone: ChipTone }> = {
  ready: { label: 'Ready for Submission', tone: 'warning' },
  awaiting: { label: 'Awaiting Response', tone: 'warning' },
  resolved: { label: 'Resolved', tone: 'success' },
};

export const sampleCases: SafetyCase[] = [
  {
    id: 'HG-CS-204',
    title: 'Platform report',
    created: '17 Nov 2026',
    status: 'ready',
    summary: 'Report prepared for a social platform about repeated unwanted messages.',
    evidenceIds: ['HG-EV-1032'],
  },
  {
    id: 'HG-CS-198',
    title: 'Safety concern',
    created: '10 Nov 2026',
    status: 'awaiting',
    summary: 'Information organised for a local support service.',
    evidenceIds: ['HG-EV-1028'],
  },
];

export const safetySteps = [
  'Preserve available evidence safely',
  'Avoid sharing sensitive content further',
  'Speak to a trusted support person',
  'Review available reporting options',
  'Prepare a report if appropriate',
] as const;
