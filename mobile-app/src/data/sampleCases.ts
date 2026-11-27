// Labels for cases and the Safety Plan steps. Cases themselves live in the
// on-device database. Statuses are tracked by the person themselves; the
// app never submits reports. Labels are read through i18n.
import type { ChipTone } from '@/components/ui/Chip';
import i18n from '@/i18n';
import type { CaseStatus } from '@/types';

const chip = (key: string, tone: ChipTone) => ({
  get label() {
    return i18n.t(key);
  },
  tone,
});

export const caseStatusChip: Record<CaseStatus, { readonly label: string; tone: ChipTone }> = {
  ready: chip('cases.status.ready', 'warning'),
  awaiting: chip('cases.status.awaiting', 'warning'),
  resolved: chip('cases.status.resolved', 'success'),
};

/** Safety Plan steps, in order (ticks are saved as "plan:<index>"). */
export const safetySteps = {
  get length() {
    return 5;
  },
  map<U>(fn: (step: string, i: number) => U): U[] {
    return Array.from({ length: 5 }, (_, i) => fn(i18n.t(`plan.steps.s${i}`), i));
  },
};
