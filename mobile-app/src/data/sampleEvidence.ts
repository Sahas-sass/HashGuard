// Labels and display options for evidence records and timeline events.
// The records themselves live in the on-device database. Labels are read
// through i18n so they follow the app language.
import type { ChipTone } from '@/components/ui/Chip';
import i18n from '@/i18n';
import type { EvidenceRecord, EvidenceStatus, EvidenceType, TimelineCategory } from '@/types';
import { formatDate } from '@/utils/format';

const TYPES: EvidenceType[] = ['message', 'profile', 'incident', 'link'];

export const evidenceTypes: { value: EvidenceType; readonly label: string }[] = TYPES.map((value) => ({
  value,
  get label() {
    return i18n.t(`evidence.types.${value}`);
  },
}));

export const evidenceTypeLabel = (t: EvidenceType) =>
  TYPES.includes(t) ? i18n.t(`evidence.types.${t}`) : i18n.t('evidence.typeFallback');

const chip = (key: string, tone: ChipTone) => ({
  get label() {
    return i18n.t(key);
  },
  tone,
});

export const statusChip: Record<EvidenceStatus, { readonly label: string; tone: ChipTone }> = {
  secured: chip('evidence.status.secured', 'success'),
  draft: chip('evidence.status.draft', 'warning'),
};

export const timelineCategoryLabel: Record<TimelineCategory, string> = {
  get evidence() {
    return i18n.t('evidence.timelineEvidence');
  },
  get reports() {
    return i18n.t('evidence.timelineReports');
  },
  get updates() {
    return i18n.t('evidence.timelineUpdates');
  },
};

/** "18 Nov 2026 · Fingerprint: Created" */
export function evidenceMeta(r: EvidenceRecord): string {
  return i18n.t('evidence.meta', {
    date: formatDate(r.createdAt),
    state: i18n.t(r.fingerprint ? 'evidence.fpCreated' : 'evidence.fpNotCreated'),
  });
}
