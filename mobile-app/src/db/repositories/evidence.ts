// Repository: evidence records and the timeline.
import * as db from '../client';
import type { Row } from '../schema';
import type { EvidenceRecord, TimelineEvent } from '@/types';

const toEvidence = (r: Row): EvidenceRecord => ({
  id: String(r.id),
  type: r.type as EvidenceRecord['type'],
  title: String(r.title),
  description: String(r.description ?? ''),
  fingerprint: r.fingerprint === null || r.fingerprint === undefined ? null : String(r.fingerprint),
  status: r.status as EvidenceRecord['status'],
  createdAt: Number(r.createdAt),
});

const toEvent = (r: Row): TimelineEvent => ({
  id: String(r.id),
  title: String(r.title),
  category: r.category as TimelineEvent['category'],
  createdAt: Number(r.createdAt),
});

export async function listEvidence(): Promise<EvidenceRecord[]> {
  return (await db.all('evidence')).map(toEvidence);
}

export async function saveEvidence(record: EvidenceRecord): Promise<void> {
  await db.upsert('evidence', { ...record });
}

export async function deleteEvidence(id: string): Promise<void> {
  await db.remove('evidence', id);
}

export async function listTimeline(): Promise<TimelineEvent[]> {
  return (await db.all('timeline')).map(toEvent);
}

export async function addTimelineEvent(event: TimelineEvent): Promise<void> {
  await db.upsert('timeline', { ...event });
}

/** Next readable record id, e.g. HG-EV-1033. */
export function nextEvidenceId(existing: EvidenceRecord[]): string {
  const max = existing.reduce((m, r) => Math.max(m, Number(r.id.replace(/\D/g, '')) || 0), 1000);
  return `HG-EV-${max + 1}`;
}
