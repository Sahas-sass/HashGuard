// Labels and display options for evidence records and timeline events.
// The records themselves live in the on-device database.
import type { ChipTone } from '@/components/ui/Chip';
import type { EvidenceRecord, EvidenceStatus, EvidenceType, TimelineCategory } from '@/types';
import { formatDate } from '@/utils/format';

export const evidenceTypes: { value: EvidenceType; label: string }[] = [
  { value: 'message', label: 'Message record' },
  { value: 'profile', label: 'Profile information' },
  { value: 'incident', label: 'Incident notes' },
  { value: 'link', label: 'Link or username' },
];

export const evidenceTypeLabel = (t: EvidenceType) => evidenceTypes.find((x) => x.value === t)?.label ?? 'Record';

export const statusChip: Record<EvidenceStatus, { label: string; tone: ChipTone }> = {
  secured: { label: 'Secured', tone: 'success' },
  draft: { label: 'Draft', tone: 'warning' },
};

export const timelineCategoryLabel: Record<TimelineCategory, string> = {
  evidence: 'Evidence',
  reports: 'Reports',
  updates: 'Updates',
};

/** "18 Nov 2026 · Fingerprint: Created" */
export function evidenceMeta(r: EvidenceRecord): string {
  return `${formatDate(r.createdAt)} · Fingerprint: ${r.fingerprint ? 'Created' : 'Not created'}`;
}
