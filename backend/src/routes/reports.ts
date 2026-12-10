// /api/reports: cases assigned to the signed-in person's organization.
// Metadata only (category, platform type, channel, dates, status); no
// province, images, messages or anything about the person who reported.
import { Router, type Request } from 'express';

import { audit } from '../audit.ts';
import { sendSignedCsv } from '../csv.ts';
import { query } from '../db.ts';
import { notify } from '../notify.ts';
import { suppress } from '../privacy.ts';
import { requirePermission } from '../session.ts';
import { authorities, categories, statuses, statusNotes, teams, type Status } from '../taxonomy.ts';
import { actor, isUuid, str } from '../util.ts';

export const reportsRouter = Router();

const PAGE_SIZE = 15;

/** Which statuses a case may move to from each status. */
export const transitions: Record<Status, Status[]> = {
  awaiting_review: ['in_progress', 'resolved'],
  in_progress: ['submitted', 'resolved'],
  submitted: ['awaiting_response', 'in_progress'],
  awaiting_response: ['resolved', 'in_progress'],
  resolved: ['in_progress'],
};

type ReportRow = {
  id: string;
  ref: string;
  category: string;
  platform: string;
  channel: string;
  status: Status;
  assigned_team: string;
  handover_to: string | null;
  received_at: Date;
  updated_at: Date;
};

const toReport = (r: ReportRow) => ({
  id: r.id,
  ref: r.ref,
  category: r.category,
  platform: r.platform,
  channel: r.channel,
  status: r.status,
  statusLabel: statuses[r.status],
  team: r.assigned_team,
  handoverTo: r.handover_to,
  receivedAt: r.received_at,
  updatedAt: r.updated_at,
});

const COLUMNS = 'id, ref, category, platform, channel, status, assigned_team, handover_to, received_at, updated_at';

function listFilters(req: Request) {
  const where = ['assigned_org_id = $1'];
  const params: unknown[] = [req.user!.orgId];
  const add = (sql: string, value: unknown) => {
    params.push(value);
    where.push(sql.replace('?', `$${params.length}`));
  };
  const q = str(req.query.q, 60);
  if (q) {
    params.push(`%${q.replace(/[\\%_]/g, '\\$&')}%`);
    const n = params.length;
    where.push(`(ref ILIKE $${n} ESCAPE '\\' OR category ILIKE $${n} ESCAPE '\\')`);
  }
  const status = str(req.query.status, 30);
  if (Object.hasOwn(statuses, status)) add('status = ?', status);
  const category = str(req.query.category, 60);
  if ((categories as readonly string[]).includes(category)) add('category = ?', category);
  return { sql: where.join(' AND '), params };
}

reportsRouter.get('/', requirePermission('reports.view'), async (req, res) => {
  const f = listFilters(req);
  const page = Math.max(1, Math.min(1000, Number(req.query.page) || 1));
  const [{ total }] = await query<{ total: number }>(`SELECT count(*)::int AS total FROM reports WHERE ${f.sql}`, f.params);
  const rows = await query<ReportRow>(
    `SELECT ${COLUMNS} FROM reports WHERE ${f.sql}
      ORDER BY (status = 'resolved'), updated_at DESC LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    f.params,
  );
  const summary = await query<{ status: Status; n: number }>(
    'SELECT status, count(*)::int AS n FROM reports WHERE assigned_org_id = $1 GROUP BY status',
    [req.user!.orgId],
  );

  res.json({
    reports: rows.map(toReport),
    total,
    page,
    pageSize: PAGE_SIZE,
    summary: (Object.keys(statuses) as Status[]).map((s) => ({
      status: s,
      label: statuses[s],
      value: summary.find((r) => r.status === s)?.n ?? 0,
    })),
    statuses,
    categories,
  });
});

async function findReport(req: Request): Promise<ReportRow | undefined> {
  const id = req.params.id as string;
  if (!isUuid(id)) return undefined;
  const [row] = await query<ReportRow>(`SELECT ${COLUMNS} FROM reports WHERE id = $1 AND assigned_org_id = $2`, [
    id,
    req.user!.orgId,
  ]);
  return row;
}

async function detail(row: ReportRow) {
  const events = await query<{ status: Status; note: string; actor_role: string | null; created_at: Date }>(
    'SELECT status, note, actor_role, created_at FROM report_events WHERE report_id = $1 ORDER BY created_at, id',
    [row.id],
  );
  return {
    ...toReport(row),
    timeline: events.map((e) => ({
      status: e.status,
      statusLabel: statuses[e.status],
      note: e.note,
      by: e.actor_role ?? 'HashGuard',
      at: e.created_at,
    })),
    next: transitions[row.status].map((s) => ({ status: s, label: statuses[s] })),
    notes: statusNotes,
    authorities,
    teams,
  };
}

reportsRouter.get('/export', requirePermission('reports.view'), async (req, res) => {
  // Counts only, no reference ids: a summary that is safe to share onwards.
  const rows = await query<{ category: string; status: Status; n: number }>(
    'SELECT category, status, count(*)::int AS n FROM reports WHERE assigned_org_id = $1 GROUP BY 1, 2',
    [req.user!.orgId],
  );
  const lines: (string | number)[][] = [];
  for (const category of categories) {
    for (const s of Object.keys(statuses) as Status[]) {
      const n = suppress(rows.find((r) => r.category === category && r.status === s)?.n ?? 0);
      lines.push([category, statuses[s], n ?? 'fewer than 5']);
    }
  }
  await sendSignedCsv(
    res,
    { kind: 'reports summary', fileStem: 'reports-summary', header: ['Category', 'Status', 'Cases'], rows: lines, count: 'case counts by category and status · counts below 5 hidden' },
    (signature) => audit({ ...actor(req), event: 'Reports summary exported', category: 'Data export', details: { signature } }),
  );
});

reportsRouter.get('/:id', requirePermission('reports.view'), async (req, res) => {
  const row = await findReport(req);
  if (!row) return res.status(404).json({ error: 'not_found' });
  res.json(await detail(row));
});

reportsRouter.patch('/:id', requirePermission('reports.update'), async (req, res) => {
  const row = await findReport(req);
  if (!row) return res.status(404).json({ error: 'not_found' });

  const status = str(req.body?.status, 30) as Status;
  const note = str(req.body?.note, 80);
  const handoverTo = str(req.body?.handoverTo, 80);
  const team = str(req.body?.team, 40);

  const errors: Record<string, string> = {};
  if (!transitions[row.status].includes(status)) errors.status = `A case that is “${statuses[row.status]}” cannot move to that status.`;
  if (!(statusNotes as readonly string[]).includes(note)) errors.note = 'Choose one of the listed notes.';
  if (status === 'submitted' && !(authorities as readonly string[]).includes(handoverTo)) errors.handoverTo = 'Choose the authority you referred the case to.';
  if (team && !(teams as readonly string[]).includes(team)) errors.team = 'Choose one of the listed teams.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'invalid', fields: errors });

  const user = req.user!;
  const [updated] = await query<ReportRow>(
    `UPDATE reports SET status = $2, updated_at = now(),
            handover_to = CASE WHEN $2 = 'submitted' THEN $3 ELSE handover_to END,
            assigned_team = CASE WHEN $2 = 'submitted' THEN 'External liaison' WHEN $4 <> '' THEN $4 ELSE assigned_team END
      WHERE id = $1 RETURNING ${COLUMNS}`,
    [row.id, status, handoverTo || null, team],
  );
  const a = actor(req);
  await query(
    'INSERT INTO report_events (report_id, status, note, actor_id, actor_role) VALUES ($1, $2, $3, $4, $5)',
    [row.id, status, note, user.id, a.actorRole],
  );
  await audit({
    ...a,
    event: status === 'submitted' ? 'Case handed over to authority' : 'Report status updated',
    category: 'Report workflow',
    details: { ref: row.ref, from: row.status, to: status, ...(status === 'submitted' ? { authority: handoverTo } : {}) },
  });
  await notify(
    user.orgId,
    'caseUpdates',
    {
      title: status === 'submitted' ? `Case handed over to ${handoverTo}` : `Case ${statuses[status].toLowerCase()}`,
      body: `Case ${row.ref} moved from “${statuses[row.status]}” to “${statuses[status]}”.`,
      link: '/reports',
    },
    { exceptUserId: user.id, permission: 'reports.view' },
  );
  res.json(await detail(updated));
});
