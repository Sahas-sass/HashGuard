// /api/analytics: aggregate views for the Dashboard, Threat Intelligence and
// Geographic Insights pages, plus a signed CSV export. Every count goes
// through privacy.ts first: anything below K is null, never the number.
import { Router, type Request } from 'express';

import { audit } from '../audit.ts';
import { sendSignedCsv } from '../csv.ts';
import { query } from '../db.ts';
import { percentChange, periodFrom, share, suppress, suppressRows, suppressSet, type Period } from '../privacy.ts';
import { requirePermission } from '../session.ts';
import { categories, platforms, provinces } from '../taxonomy.ts';
import { actor } from '../util.ts';

export const analyticsRouter = Router();

const TZ = 'Asia/Colombo';
type Granularity = 'day' | 'week' | 'month';

async function orgDefaults(orgId: string) {
  const [o] = await query<{ default_period_days: number; default_region: string }>(
    'SELECT default_period_days, default_region FROM organizations WHERE id = $1',
    [orgId],
  );
  return o;
}

async function period(req: Request): Promise<Period> {
  const defaults = await orgDefaults(req.user!.orgId);
  return periodFrom(req.query.days, defaults.default_period_days);
}

function granularity(value: unknown, days: number): Granularity {
  if (value === 'day' || value === 'week' || value === 'month') return value;
  return days <= 7 ? 'day' : days <= 90 ? 'week' : 'month';
}

const periodJson = (p: Period) => ({ days: p.days, from: p.from, to: p.to });

/** How many equal windows a period is split into for a given grouping. */
export function bucketCount(days: number, g: Granularity): number {
  const size = g === 'day' ? 1 : g === 'week' ? 7 : 365 / 12;
  return Math.max(1, Math.round(days / size));
}

/**
 * Counts per time window for each named filter, with empty windows as 0.
 * Windows are equal in length and end now, so the last one is never a
 * half-finished week or month that would look like a sudden drop.
 * `filters` are SQL conditions on `r` using parameters from $4 on.
 */
async function bucketed(p: Period, g: Granularity, filters: { name: string; sql: string }[], params: unknown[] = []) {
  const n = bucketCount(p.days, g);
  const width = (p.to.getTime() - p.from.getTime()) / n;
  const counts = filters.map((f, i) => `count(*) FILTER (WHERE ${f.sql})::int AS c${i}`).join(', ');
  const rows = await query<Record<string, number>>(
    `SELECT least(width_bucket(extract(epoch FROM r.received_at), extract(epoch FROM $1::timestamptz),
                              extract(epoch FROM $2::timestamptz), $3::int), $3::int) AS slot, ${counts}
       FROM reports r WHERE r.received_at >= $1 AND r.received_at < $2
      GROUP BY 1`,
    [p.from, p.to, n, ...params],
  );
  const bySlot = new Map(rows.map((r) => [Number(r.slot), r]));
  return {
    granularity: g,
    buckets: Array.from({ length: n }, (_, i) => new Date(p.from.getTime() + i * width)),
    series: filters.map((f, i) => ({
      name: f.name,
      values: Array.from({ length: n }, (_, slot) => suppress(Number(bySlot.get(slot + 1)?.[`c${i}`] ?? 0))),
    })),
  };
}

/** Counts in 7 equal slices of the period, for KPI sparklines (never shown as numbers). */
async function spark(p: Period, table: string, timeCol: string, where: string, params: unknown[]) {
  const rows = await query<{ slice: number; n: number }>(
    `SELECT width_bucket(extract(epoch FROM ${timeCol}), extract(epoch FROM $1::timestamptz),
                         extract(epoch FROM $2::timestamptz), 7) AS slice, count(*)::int AS n
       FROM ${table} WHERE ${timeCol} >= $1 AND ${timeCol} < $2 AND ${where}
      GROUP BY 1`,
    [p.from, p.to, ...params],
  );
  return Array.from({ length: 7 }, (_, i) => rows.find((r) => r.slice === i + 1)?.n ?? 0);
}

/**
 * Whether the period before this one is fully covered by data. If reporting
 * started part-way through it, a comparison would show a false jump.
 */
async function comparable(p: Period) {
  const [r] = await query<{ first: Date | null }>('SELECT min(received_at) AS first FROM reports');
  return r.first !== null && r.first <= p.prevFrom;
}

type PatternRow = { category: string; platform: string; cur: number; prev: number; first: Date | null; last: Date | null };

/** Category x platform groups in the period, compared with the period before. */
async function patterns(p: Period) {
  const canCompare = await comparable(p);
  const rows = await query<PatternRow>(
    `SELECT category, platform,
            count(*) FILTER (WHERE received_at >= $2)::int AS cur,
            count(*) FILTER (WHERE received_at < $2)::int AS prev,
            min(received_at) FILTER (WHERE received_at >= $2) AS first,
            max(received_at) FILTER (WHERE received_at >= $2) AS last
       FROM reports WHERE received_at >= $1 AND received_at < $3
      GROUP BY category, platform`,
    [p.prevFrom, p.from, p.to],
  );
  return rows
    .filter((r) => suppress(r.cur) !== null) // groups too small to show are left out entirely
    .map((r) => {
      const change = canCompare ? percentChange(r.cur, suppress(r.prev)) : null;
      // A group that was too small to show before and is visible now is rising.
      const trend = !canCompare ? 'Stable' : change === null ? 'Rising' : change >= 20 ? 'Rising' : change <= -20 ? 'Declining' : 'Stable';
      const status = trend === 'Rising' && (change === null || change >= 50) ? 'Emerging' : trend === 'Rising' ? 'Monitoring' : 'Observed';
      const code = 1000 + categories.indexOf(r.category as (typeof categories)[number]) * 10 + platforms.indexOf(r.platform as (typeof platforms)[number]);
      return {
        id: `TP-${code}`,
        category: r.category,
        platform: r.platform,
        firstObserved: r.first,
        lastObserved: r.last,
        reports: r.cur,
        change,
        trend: trend as 'Rising' | 'Stable' | 'Declining',
        status: status as 'Emerging' | 'Monitoring' | 'Observed',
      };
    })
    .sort((a, b) => b.reports - a.reports);
}

async function countBy(column: 'category' | 'platform' | 'province', p: Period, labels: readonly string[]) {
  const rows = await query<{ label: string; n: number }>(
    `SELECT ${column} AS label, count(*)::int AS n FROM reports
      WHERE received_at >= $1 AND received_at < $2 GROUP BY 1`,
    [p.from, p.to],
  );
  return labels.map((label) => ({ label, value: rows.find((r) => r.label === label)?.n ?? 0 }));
}

/** Province totals for the period and the one before, with categories. */
async function provinceData(p: Period) {
  const canCompare = await comparable(p);
  const rows = await query<{ province: string; category: string; cur: number; prev: number }>(
    `SELECT province, category,
            count(*) FILTER (WHERE received_at >= $2)::int AS cur,
            count(*) FILTER (WHERE received_at < $2)::int AS prev
       FROM reports WHERE received_at >= $1 AND received_at < $3
      GROUP BY 1, 2`,
    [p.prevFrom, p.from, p.to],
  );
  const totals = provinces.map((name) => rows.filter((r) => r.province === name).reduce((s, r) => s + r.cur, 0));
  const prevTotals = provinces.map((name) => rows.filter((r) => r.province === name).reduce((s, r) => s + r.prev, 0));
  const shown = suppressSet(totals);
  const shownPrev = suppressSet(prevTotals);
  const max = Math.max(0, ...shown.map((v) => v ?? 0));

  return provinces.map((name, i) => {
    const value = shown[i]!;
    const cats = suppressRows(
      categories.map((label) => ({ label, value: rows.find((r) => r.province === name && r.category === label)?.cur ?? 0 })),
    )
      .filter((c) => c.value !== null)
      .sort((a, b) => b.value! - a.value!);
    return {
      name,
      reports: value,
      change: value === null || !canCompare ? null : percentChange(value, shownPrev[i]!),
      leading: value === null ? null : (cats[0]?.label ?? null),
      level: value === null ? 'Hidden' : value >= max * 0.5 ? 'Higher' : value >= max * 0.2 ? 'Moderate' : 'Lower',
      categories: value === null ? [] : cats,
    };
  });
}

async function latestReport() {
  const [r] = await query<{ at: Date | null }>('SELECT max(received_at) AS at FROM reports');
  return r.at;
}

/* ---------- Dashboard ---------- */

analyticsRouter.get('/overview', requirePermission('analytics.view'), async (req, res) => {
  const user = req.user!;
  const p = await period(req);
  const g = granularity(req.query.g, p.days);

  const [totals] = await query<{ cur: number; prev: number }>(
    `SELECT count(*) FILTER (WHERE received_at >= $2)::int AS cur, count(*) FILTER (WHERE received_at < $2)::int AS prev
       FROM reports WHERE received_at >= $1 AND received_at < $3`,
    [p.prevFrom, p.from, p.to],
  );
  const [cases] = await query<{ open: number; received: number; resolved: number }>(
    `SELECT count(*) FILTER (WHERE status <> 'resolved')::int AS open,
            count(*) FILTER (WHERE received_at >= $2 AND received_at < $3)::int AS received,
            count(*) FILTER (WHERE received_at >= $2 AND received_at < $3 AND status = 'resolved')::int AS resolved
       FROM reports WHERE assigned_org_id = $1`,
    [user.orgId, p.from, p.to],
  );
  const [programs] = await query<{ sessions: number; institutions: number }>(
    `SELECT count(*)::int AS sessions, count(DISTINCT institution_code)::int AS institutions
       FROM program_sessions WHERE org_id = $1 AND held_on >= ($2::timestamptz AT TIME ZONE '${TZ}')::date
        AND held_on <= ($3::timestamptz AT TIME ZONE '${TZ}')::date`,
    [user.orgId, p.from, p.to],
  );
  const [network] = await query<{ orgs: number }>(
    `SELECT count(DISTINCT org)::int AS orgs FROM (
       SELECT assigned_org_id AS org FROM reports WHERE received_at >= $1 AND received_at < $2 AND assigned_org_id IS NOT NULL
       UNION SELECT org_id FROM campaigns WHERE status <> 'draft' AND starts_on <= $2::date AND ends_on >= $1::date
     ) o`,
    [p.from, p.to],
  );
  const found = await patterns(p);
  const reported = suppress(totals.cur);
  const canCompare = await comparable(p);

  const regions = await provinceData(p);
  const top = regions.filter((r) => r.reports !== null).sort((a, b) => b.reports! - a.reports!)[0] ?? null;
  const categoryRows = suppressRows(await countBy('category', p, categories));
  const platformRows = suppressRows(await countBy('platform', p, platforms));

  const activity = await query<{ activity: string; category: string; at: Date; detail: string; team: string; status: string }>(
    `SELECT * FROM (
       SELECT CASE WHEN status = 'completed' THEN 'Campaign completed'
                   WHEN status = 'published' AND starts_on > current_date THEN 'Campaign scheduled'
                   WHEN status = 'published' THEN 'Campaign running'
                   ELSE 'Campaign draft saved' END AS activity,
              'Prevention' AS category,
              CASE WHEN status = 'completed' THEN LEAST(now(), ends_on::timestamptz)
                   WHEN status = 'published' AND starts_on <= current_date THEN starts_on::timestamptz
                   WHEN status = 'published' THEN created_at
                   ELSE updated_at END AS at,
              title AS detail, 'Program team' AS team,
              CASE status WHEN 'completed' THEN 'Completed' WHEN 'published' THEN 'Published' ELSE 'Draft' END AS status
         FROM campaigns WHERE org_id = $1
       UNION ALL
       SELECT 'Awareness sessions held', 'Programs', max(held_on)::timestamptz,
              count(*) || ' sessions · ' || sum(participants) || ' participants', 'Program team', 'Completed'
         FROM program_sessions WHERE org_id = $1 AND held_on > current_date - 7 HAVING count(*) > 0
       UNION ALL
       SELECT 'Case updates recorded', 'Reports', max(e.created_at), count(*) || ' status changes', 'Response team', 'Recorded'
         FROM report_events e JOIN reports r ON r.id = e.report_id
        WHERE r.assigned_org_id = $1 AND e.actor_id IS NOT NULL AND e.created_at > now() - interval '7 days'
       HAVING count(*) > 0
     ) a WHERE at > now() - interval '60 days' ORDER BY at DESC LIMIT 5`,
    [user.orgId],
  );

  res.json({
    period: periodJson(p),
    updatedAt: await latestReport(),
    kpis: {
      reported: { value: reported, change: canCompare ? percentChange(reported, suppress(totals.prev)) : null, spark: await spark(p, 'reports', 'received_at', 'true', []) },
      active: { value: cases.open },
      resolved: {
        value: cases.resolved,
        rate: share(cases.resolved, cases.received),
        spark: await spark(p, 'reports', 'received_at', "assigned_org_id = $3 AND status = 'resolved'", [user.orgId]),
      },
      emerging: { value: found.filter((f) => f.status === 'Emerging').length, monitoring: found.filter((f) => f.status === 'Monitoring').length },
      sessions: {
        value: programs.sessions,
        institutions: programs.institutions,
        spark: await spark(p, 'program_sessions', 'held_on::timestamptz', 'org_id = $3', [user.orgId]),
      },
      organizations: { value: network.orgs },
    },
    trend: await bucketed(p, g, [
      { name: 'All reports', sql: 'true' },
      { name: 'AI-manipulated content', sql: "r.category = 'AI-manipulated content'" },
      { name: 'Online threats & blackmail', sql: "r.category = 'Online threats & blackmail'" },
    ]),
    categories: categoryRows,
    platforms: platformRows.map((r) => ({ ...r, pct: share(r.value, totals.cur) })),
    topRegion: top && { name: top.name, reports: top.reports, level: top.level },
    regions: regions.map((r) => ({ name: r.name, level: r.level })),
    activity,
  });
});

/* ---------- Threat intelligence ---------- */

analyticsRouter.get('/threats', requirePermission('threats.view'), async (req, res) => {
  const p = await period(req);
  const g = granularity(req.query.g, p.days);
  const found = await patterns(p);
  const emerging = found.filter((f) => f.status === 'Emerging');

  const [totals] = await query<{ cur: number; prev: number }>(
    `SELECT count(*) FILTER (WHERE received_at >= $2)::int AS cur, count(*) FILTER (WHERE received_at < $2)::int AS prev
       FROM reports WHERE received_at >= $1 AND received_at < $3`,
    [p.prevFrom, p.from, p.to],
  );
  const leadingEmerging = [...emerging].sort((a, b) => b.reports - a.reports)[0];

  res.json({
    period: periodJson(p),
    stats: {
      patterns: found.length,
      mostFrequentEmerging: leadingEmerging?.category ?? null,
      emerging: emerging.length,
      volumeChange: (await comparable(p)) ? percentChange(suppress(totals.cur), suppress(totals.prev)) : null,
    },
    trend: await bucketed(
      p,
      g,
      [
        { name: 'All pattern reports', sql: 'true' },
        { name: 'Emerging patterns', sql: '(r.category, r.platform) IN (SELECT * FROM unnest($4::text[], $5::text[]))' },
      ],
      [emerging.map((e) => e.category), emerging.map((e) => e.platform)],
    ),
    patterns: found,
    categories,
    platforms,
  });
});

/* ---------- Geographic insights ---------- */

analyticsRouter.get('/regions', requirePermission('analytics.view'), async (req, res) => {
  const p = await period(req);
  const g = granularity(req.query.g, p.days);
  const defaults = await orgDefaults(req.user!.orgId);
  const requested = typeof req.query.province === 'string' ? req.query.province : defaults.default_region;
  const province = (provinces as readonly string[]).includes(requested) ? requested : 'Western Province';

  const regions = await provinceData(p);
  const selected = regions.find((r) => r.name === province)!;
  const trend = await bucketed(p, g, [
    { name: province, sql: 'r.province = $4' },
    { name: 'All provinces', sql: 'true' },
  ], [province]);
  // The comparison line is the average province, not the national total.
  const national = trend.series[1]!;
  const average = { name: 'Average province', values: national.values.map((v) => (v === null ? null : suppress(Math.round(v / provinces.length)))) };
  // A hidden province gets no trend line either.
  const own = selected.reports === null ? { ...trend.series[0]!, values: trend.series[0]!.values.map(() => null) } : trend.series[0]!;

  res.json({
    period: periodJson(p),
    province,
    regions,
    trend: { granularity: trend.granularity, buckets: trend.buckets, series: [own, average] },
  });
});

/* ---------- Export ---------- */

analyticsRouter.get('/export', requirePermission('analytics.export'), async (req, res) => {
  const p = await period(req);
  const shown = (v: number | null) => (v === null ? 'fewer than 5' : v);
  const from = p.from.toISOString().slice(0, 10);
  const to = p.to.toISOString().slice(0, 10);

  const rows: (string | number | null)[][] = [];
  for (const r of suppressRows(await countBy('category', p, categories))) rows.push(['Concern category', r.label, shown(r.value), from, to]);
  for (const r of suppressRows(await countBy('platform', p, platforms))) rows.push(['Platform type', r.label, shown(r.value), from, to]);
  for (const r of await provinceData(p)) rows.push(['Province', r.name, shown(r.reports), from, to]);
  for (const t of await patterns(p)) rows.push([`Pattern ${t.id} (${t.status})`, `${t.category} · ${t.platform}`, t.reports, from, to]);

  await sendSignedCsv(
    res,
    {
      kind: 'analytics export',
      fileStem: 'analytics',
      header: ['Section', 'Item', 'Reports', 'From', 'To'],
      rows,
      count: `${p.days}-day period · counts below 5 hidden`,
    },
    (signature) =>
      audit({ ...actor(req), event: 'Analytics export downloaded', category: 'Data export', details: { days: p.days, signature } }),
  );
});
