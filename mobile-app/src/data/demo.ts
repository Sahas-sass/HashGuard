// Fictional demo data for presentations. Loaded only when someone taps
// "Load demo data" in Settings; a new install starts empty.
import * as db from '@/db/client';
import type { Row } from '@/db/schema';

const DAY = 86_400_000;

/** IDs of the fictional demo records, so screens can label them "Sample data". */
const SAMPLE_IDS = new Set(['HG-EV-1032', 'HG-EV-1028', 'HG-CS-204', 'HG-CS-198', 'demo_c1', 'demo_c2']);

export function isSample(id: string): boolean {
  return SAMPLE_IDS.has(id);
}

export async function loadDemoData(now = Date.now()): Promise<void> {
  const evidence: Row[] = [
    {
      id: 'HG-EV-1032',
      type: 'message',
      title: 'Message record',
      description: 'Repeated unwanted messages received from an unknown account.',
      fingerprint: '9f2c1a7e5b3d48c0a6e1f4b7d2c9a8e3f0b5d6c1a2e7f4b9c8d3a6e1f0b2c5d7',
      status: 'secured',
      createdAt: now - 2 * 60 * 60 * 1000,
    },
    {
      id: 'HG-EV-1028',
      type: 'profile',
      title: 'Profile information',
      description: 'Details of an impersonation profile, noted for reporting.',
      fingerprint: null,
      status: 'draft',
      createdAt: now - 3 * DAY,
    },
  ];
  const timeline: Row[] = [
    { id: 'demo_t1', title: 'Evidence record created', category: 'evidence', createdAt: now - 2 * 60 * 60 * 1000 },
    { id: 'demo_t2', title: 'Local fingerprint created', category: 'evidence', createdAt: now - 2 * 60 * 60 * 1000 + 120_000 },
    { id: 'demo_t3', title: 'Report prepared', category: 'reports', createdAt: now - DAY },
    { id: 'demo_t4', title: 'Reporting status updated', category: 'updates', createdAt: now - 12 * DAY },
  ];
  const cases: Row[] = [
    {
      id: 'HG-CS-204',
      title: 'Platform report',
      status: 'ready',
      summary: 'Report prepared for a social platform about repeated unwanted messages.',
      evidenceIds: JSON.stringify(['HG-EV-1032']),
      createdAt: now - DAY,
    },
    {
      id: 'HG-CS-198',
      title: 'Safety concern',
      status: 'awaiting',
      summary: 'Information organised for a local support service.',
      evidenceIds: JSON.stringify(['HG-EV-1028']),
      createdAt: now - 8 * DAY,
    },
  ];
  const contacts: Row[] = [
    { id: 'demo_c1', name: 'Maya Perera', relationship: 'Aunt', prefers: 'Call', createdAt: now - 20 * DAY },
    { id: 'demo_c2', name: 'Nimal Silva', relationship: 'Teacher', prefers: 'Message', createdAt: now - 19 * DAY },
  ];
  const checklist: Row[] = [
    { key: 'plan:0', done: 1 },
    { key: 'plan:1', done: 1 },
  ];

  await db.upsertMany('evidence', evidence);
  await db.upsertMany('timeline', timeline);
  await db.upsertMany('cases', cases);
  await db.upsertMany('contacts', contacts);
  await db.upsertMany('checklist', checklist);
}
