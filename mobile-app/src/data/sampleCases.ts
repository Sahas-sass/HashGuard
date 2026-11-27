// Labels for cases and the Safety Plan steps. Cases themselves live in the
// on-device database. Statuses are tracked by the person themselves; the
// app never submits reports.
import type { ChipTone } from '@/components/ui/Chip';
import type { CaseStatus } from '@/types';

export const caseStatusChip: Record<CaseStatus, { label: string; tone: ChipTone }> = {
  ready: { label: 'Ready for Submission', tone: 'warning' },
  awaiting: { label: 'Awaiting Response', tone: 'warning' },
  resolved: { label: 'Resolved', tone: 'success' },
};

export const safetySteps = [
  'Preserve available evidence safely',
  'Avoid sharing sensitive content further',
  'Speak to a trusted support person',
  'Review available reporting options',
  'Prepare a report if appropriate',
] as const;
