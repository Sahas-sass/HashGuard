// Fictional demo data for presentations. Loaded only when someone taps
// "Load demo data" in Settings; a new install starts empty.
import * as db from '@/db/client';
import type { Row } from '@/db/schema';
import i18n from '@/i18n';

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
      title: i18n.t('evidence.types.message'),
      description: i18n.t('demo.ev1'),
      fingerprint: '9f2c1a7e5b3d48c0a6e1f4b7d2c9a8e3f0b5d6c1a2e7f4b9c8d3a6e1f0b2c5d7',
      status: 'secured',
      createdAt: now - 2 * 60 * 60 * 1000,
    },
    {
      id: 'HG-EV-1028',
      type: 'profile',
      title: i18n.t('evidence.types.profile'),
      description: i18n.t('demo.ev2'),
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
      title: i18n.t('pack.caseTitle'),
      status: 'ready',
      summary: i18n.t('demo.case1'),
      evidenceIds: JSON.stringify(['HG-EV-1032']),
      createdAt: now - DAY,
    },
    {
      id: 'HG-CS-198',
      title: i18n.t('demo.case2Title'),
      status: 'awaiting',
      summary: i18n.t('demo.case2'),
      evidenceIds: JSON.stringify(['HG-EV-1028']),
      createdAt: now - 8 * DAY,
    },
  ];
  const contacts: Row[] = [
    { id: 'demo_c1', name: 'Maya Perera', relationship: i18n.t('demo.aunt'), prefers: 'Call', createdAt: now - 20 * DAY },
    { id: 'demo_c2', name: 'Nimal Silva', relationship: i18n.t('demo.teacher'), prefers: 'Message', createdAt: now - 19 * DAY },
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
