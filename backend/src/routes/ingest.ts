// /api/ingest: where the HashGuard mobile app sends anonymized reports.
// No session: the app proves itself with a shared key. Only a category, a
// platform type, a province and a channel are accepted (see ingest.ts).
import { randomInt, timingSafeEqual } from 'node:crypto';

import express, { Router } from 'express';

import { audit } from '../audit.ts';
import { config } from '../config.ts';
import { query } from '../db.ts';
import { readIngest } from '../ingest.ts';
import { notify } from '../notify.ts';

export const ingestRouter = Router();

const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newRef = () =>
  `HG-${String(new Date().getFullYear()).slice(2)}-${Array.from({ length: 6 }, () => REF_CHARS[randomInt(REF_CHARS.length)]).join('')}`;

function keyMatches(given: unknown): boolean {
  if (!config.ingestKey || typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(config.ingestKey);
  return a.length === b.length && timingSafeEqual(a, b);
}

// At most 60 reports a minute in total: enough for a pilot, and a brake on floods.
let windowStart = Date.now();
let inWindow = 0;
function underLimit() {
  if (Date.now() - windowStart > 60_000) {
    windowStart = Date.now();
    inWindow = 0;
  }
  return ++inWindow <= 60;
}

ingestRouter.post('/reports', express.json({ limit: '2kb' }), async (req, res) => {
  if (!config.ingestKey) return res.status(503).json({ error: 'intake_disabled' });
  if (!keyMatches(req.get('x-hashguard-ingest-key'))) return res.status(401).json({ error: 'bad_key' });
  if (!underLimit()) return res.status(429).json({ error: 'slow_down' });

  const result = readIngest(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error, field: result.field });
  const r = result.report;

  // Route to the verified partner with the fewest open cases.
  const [org] = await query<{ id: string }>(
    `SELECT o.id FROM organizations o
      WHERE o.verified_at IS NOT NULL
      ORDER BY (SELECT count(*) FROM reports x WHERE x.assigned_org_id = o.id AND x.status <> 'resolved'), o.created_at
      LIMIT 1`,
  );
  const [row] = await query<{ id: string; ref: string }>(
    `INSERT INTO reports (ref, category, platform, province, channel, assigned_org_id, assigned_team)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, ref`,
    [newRef(), r.category, r.platform, r.province, r.channel, org?.id ?? null, org ? 'Response Unit A' : ''],
  );
  await query("INSERT INTO report_events (report_id, status, note) VALUES ($1, 'awaiting_review', 'Report received')", [row.id]);
  if (org) {
    await audit({ orgId: org.id, actorId: null, actorRole: 'HashGuard app', event: 'Anonymized report received', category: 'Report workflow', details: { ref: row.ref } });
    await notify(org.id, 'caseUpdates', { title: 'New report to review', body: 'A new anonymized report was assigned to your organization.', link: '/reports' }, { permission: 'reports.update' });
  }
  res.status(201).json({ ref: row.ref, status: 'Awaiting review' });
});
