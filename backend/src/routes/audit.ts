// /api/audit: the organization's audit log, filtered and paged, and a signed
// CSV export. Rows show roles, never names, emails, passwords or tokens.
import { Router, type Request } from 'express';

import { audit } from '../audit.ts';
import { sendSignedCsv, stamp, TZ } from '../csv.ts';
import { query } from '../db.ts';
import { requirePermission } from '../session.ts';
import { actor, str } from '../util.ts';

export const auditRouter = Router();

const PAGE_SIZE = 20;
const EXPORT_LIMIT = 10_000;

type AuditRow = {
  id: string;
  event: string;
  actor_role: string | null;
  category: string;
  result: 'Success' | 'Blocked';
  created_at: Date;
};

/** WHERE clause and parameters for the filters in the query string. */
function filters(req: Request) {
  const where = ['org_id = $1'];
  const params: unknown[] = [req.user!.orgId];
  const add = (sql: string, value: unknown) => {
    params.push(value);
    where.push(sql.replace('?', `$${params.length}`));
  };

  const q = str(req.query.q, 100);
  if (q) {
    params.push(`%${q.replace(/[\\%_]/g, '\\$&')}%`);
    const n = `$${params.length}`;
    where.push(`(event ILIKE ${n} OR actor_role ILIKE ${n} OR category ILIKE ${n})`);
  }
  const category = str(req.query.category, 60);
  if (category) add('category = ?', category);
  const result = str(req.query.result, 10);
  if (result === 'Success' || result === 'Blocked') add('result = ?', result);
  const isDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
  const from = str(req.query.from, 10);
  if (isDate(from)) add(`created_at >= (?::date)::timestamp AT TIME ZONE '${TZ}'`, from);
  const to = str(req.query.to, 10);
  if (isDate(to)) add(`created_at < (?::date + 1)::timestamp AT TIME ZONE '${TZ}'`, to);

  return { sql: where.join(' AND '), params, applied: { q, category, result, from, to } };
}

const toEvent = (r: AuditRow) => ({
  id: r.id,
  event: r.event,
  role: r.actor_role ?? 'Unknown account',
  category: r.category,
  result: r.result,
  createdAt: r.created_at,
});

auditRouter.get('/', requirePermission('audit.view'), async (req, res) => {
  const f = filters(req);
  const page = Math.max(1, Math.min(10_000, Number.parseInt(str(req.query.page, 6), 10) || 1));

  const [{ total }] = await query<{ total: number }>(`SELECT count(*)::int AS total FROM audit_events WHERE ${f.sql}`, f.params);
  const rows = await query<AuditRow>(
    `SELECT id, event, actor_role, category, result, created_at FROM audit_events
      WHERE ${f.sql} ORDER BY created_at DESC, id DESC
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    f.params,
  );
  const categories = await query<{ category: string }>(
    'SELECT DISTINCT category FROM audit_events WHERE org_id = $1 ORDER BY category',
    [req.user!.orgId],
  );
  res.json({
    events: rows.map(toEvent),
    total,
    page,
    pageSize: PAGE_SIZE,
    categories: categories.map((c) => c.category),
  });
});

auditRouter.get('/export', requirePermission('audit.view'), async (req, res) => {
  const f = filters(req);
  const rows = await query<AuditRow>(
    `SELECT id, event, actor_role, category, result, created_at FROM audit_events
      WHERE ${f.sql} ORDER BY created_at DESC, id DESC LIMIT ${EXPORT_LIMIT}`,
    f.params,
  );

  await sendSignedCsv(
    res,
    {
      kind: 'audit export',
      fileStem: 'audit',
      header: ['Event ID', 'Time (Asia/Colombo)', 'Event', 'User role', 'Category', 'Result'],
      rows: rows.map((r) => [r.id, stamp(r.created_at), r.event, r.actor_role ?? 'Unknown account', r.category, r.result]),
      count: `${rows.length} events`,
    },
    (signature) =>
      audit({
        ...actor(req),
        event: 'Audit log exported',
        category: 'Data export',
        details: { rows: rows.length, filters: f.applied, signature },
      }),
  );
});
