// /api/campaigns: the organization's prevention campaigns and the awareness
// sessions held for them. Sessions are counts only, never attendee names.
import { Router, type Request } from 'express';

import { audit } from '../audit.ts';
import { query } from '../db.ts';
import { notify } from '../notify.ts';
import { periodFrom } from '../privacy.ts';
import { requirePermission } from '../session.ts';
import { audiences, campaignCategories, institutionTypes, languages } from '../taxonomy.ts';
import { actor, isUuid, str } from '../util.ts';

export const campaignsRouter = Router();

type CampaignRow = {
  id: string;
  title: string;
  category: string;
  starts_on: string | null;
  ends_on: string | null;
  audiences: string[];
  languages: string[];
  resource_ids: string[];
  status: 'draft' | 'published' | 'completed';
  created_at: Date;
  updated_at: Date;
  sessions: number;
  participants: number;
};

const SELECT = `SELECT c.id, c.title, c.category, to_char(c.starts_on, 'YYYY-MM-DD') AS starts_on,
       to_char(c.ends_on, 'YYYY-MM-DD') AS ends_on, c.audiences, c.languages, c.resource_ids, c.status,
       c.created_at, c.updated_at,
       (SELECT count(*)::int FROM program_sessions s WHERE s.campaign_id = c.id) AS sessions,
       (SELECT coalesce(sum(participants), 0)::int FROM program_sessions s WHERE s.campaign_id = c.id) AS participants
  FROM campaigns c`;

async function resourceTitles(): Promise<Map<string, string>> {
  const rows = await query<{ id: string; title: string }>('SELECT id, title FROM resources ORDER BY title');
  return new Map(rows.map((r) => [r.id, r.title]));
}

/** "Upcoming", "Running" or "Ended" for a published campaign, from its dates. */
function phase(c: CampaignRow, today: string) {
  if (c.status !== 'published') return null;
  if (c.starts_on && c.starts_on > today) return 'Upcoming';
  if (c.ends_on && c.ends_on < today) return 'Ended';
  return 'Running';
}

function toCampaign(c: CampaignRow, titles: Map<string, string>, today: string) {
  return {
    id: c.id,
    title: c.title,
    category: c.category,
    startsOn: c.starts_on,
    endsOn: c.ends_on,
    audiences: c.audiences,
    languages: c.languages,
    resources: c.resource_ids.map((id) => ({ id, title: titles.get(id) ?? 'Removed resource' })),
    status: c.status,
    phase: phase(c, today),
    sessions: c.sessions,
    participants: c.participants,
    updatedAt: c.updated_at,
  };
}

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(new Date());

campaignsRouter.get('/', async (req, res) => {
  const rows = await query<CampaignRow>(`${SELECT} WHERE c.org_id = $1 ORDER BY c.starts_on DESC NULLS FIRST`, [req.user!.orgId]);
  const titles = await resourceTitles();
  const t = today();
  res.json({ campaigns: rows.map((c) => toCampaign(c, titles, t)) });
});

campaignsRouter.get('/options', async (_req, res) => {
  const titles = await resourceTitles();
  res.json({
    categories: campaignCategories,
    audiences,
    languages,
    institutionTypes,
    resources: [...titles].map(([id, title]) => ({ id, title })),
  });
});

/** Programs page: sessions, institutions and modules for the period, and upcoming campaigns. */
campaignsRouter.get('/summary', async (req, res) => {
  const orgId = req.user!.orgId;
  const [org] = await query<{ default_period_days: number }>('SELECT default_period_days FROM organizations WHERE id = $1', [orgId]);
  const p = periodFrom(req.query.days, org.default_period_days);
  const from = p.from.toISOString().slice(0, 10);
  const to = today();

  const [stats] = await query<{ sessions: number; institutions: number; modules: number; participants: number }>(
    `SELECT count(*)::int AS sessions, count(DISTINCT institution_code)::int AS institutions,
            coalesce(sum(modules_completed), 0)::int AS modules, coalesce(sum(participants), 0)::int AS participants
       FROM program_sessions WHERE org_id = $1 AND held_on >= $2 AND held_on <= $3`,
    [orgId, from, to],
  );
  const g = p.days <= 7 ? 'day' : p.days <= 90 ? 'week' : 'month';
  const n = g === 'day' ? p.days : g === 'week' ? Math.round(p.days / 7) : 12;
  const width = p.days / n;
  const rows = await query<{ slot: number; participants: number; modules: number }>(
    `SELECT least(floor((held_on - $2::date) / $4::float)::int + 1, $5::int) AS slot,
            sum(participants)::int AS participants, sum(modules_completed)::int AS modules
       FROM program_sessions WHERE org_id = $1 AND held_on >= $2 AND held_on <= $3 GROUP BY 1`,
    [orgId, from, to, width, n],
  );
  const series = (key: 'participants' | 'modules') => Array.from({ length: n }, (_, i) => rows.find((r) => r.slot === i + 1)?.[key] ?? 0);

  const titles = await resourceTitles();
  const upcoming = await query<CampaignRow>(
    `${SELECT} WHERE c.org_id = $1 AND c.status = 'published' AND c.ends_on >= $2 ORDER BY c.starts_on LIMIT 4`,
    [orgId, to],
  );

  res.json({
    period: { days: p.days, from: p.from, to: p.to },
    stats: { ...stats, upcoming: upcoming.filter((c) => (c.starts_on ?? '') > to).length },
    trend: {
      granularity: g,
      buckets: Array.from({ length: n }, (_, i) => new Date(p.from.getTime() + i * width * 86_400_000)),
      // Session counts describe the partner's own work, not victims, so they are not suppressed.
      series: [
        { name: 'Participants reached', values: series('participants') },
        { name: 'Modules completed', values: series('modules') },
      ],
    },
    upcoming: upcoming.map((c) => toCampaign(c, titles, to)),
  });
});

type Fields = { title: string; category: string; startsOn: string | null; endsOn: string | null; audiences: string[]; languages: string[]; resourceIds: string[] };

/** Validates a campaign body; returns the clean fields or field errors. */
async function readCampaign(req: Request): Promise<{ fields?: Fields; errors?: Record<string, string> }> {
  const body = req.body ?? {};
  const list = (v: unknown, allowed: readonly string[]) =>
    Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && allowed.includes(x)))] : [];
  const date = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  const titles = await resourceTitles();

  const fields: Fields = {
    title: str(body.title, 80),
    category: str(body.category, 60),
    startsOn: date(body.startsOn),
    endsOn: date(body.endsOn),
    audiences: list(body.audiences, audiences),
    languages: list(body.languages, languages),
    resourceIds: list(body.resourceIds, [...titles.keys()]),
  };
  const errors: Record<string, string> = {};
  if (fields.title.length < 3) errors.title = 'Give the campaign a title of at least 3 characters.';
  if (!(campaignCategories as readonly string[]).includes(fields.category)) errors.category = 'Choose a category.';
  if (fields.startsOn && fields.endsOn && fields.endsOn < fields.startsOn) errors.endsOn = 'The end date must be on or after the start date.';
  if (!fields.audiences.length) errors.audiences = 'Choose at least one audience.';
  if (!fields.languages.length) errors.languages = 'Choose at least one language.';
  return Object.keys(errors).length ? { errors } : { fields };
}

async function loadCampaign(req: Request) {
  const id = req.params.id as string;
  if (!isUuid(id)) return undefined;
  const [row] = await query<CampaignRow>(`${SELECT} WHERE c.id = $1 AND c.org_id = $2`, [id, req.user!.orgId]);
  return row;
}

async function respond(id: string) {
  const [row] = await query<CampaignRow>(`${SELECT} WHERE c.id = $1`, [id]);
  return toCampaign(row, await resourceTitles(), today());
}

campaignsRouter.post('/', requirePermission('campaigns.manage'), async (req, res) => {
  const { fields, errors } = await readCampaign(req);
  if (!fields) return res.status(400).json({ error: 'invalid', fields: errors });
  const [row] = await query<{ id: string }>(
    `INSERT INTO campaigns (org_id, title, category, starts_on, ends_on, audiences, languages, resource_ids, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [req.user!.orgId, fields.title, fields.category, fields.startsOn, fields.endsOn, fields.audiences, fields.languages, fields.resourceIds, req.user!.id],
  );
  await audit({ ...actor(req), event: 'Campaign draft created', category: 'Prevention', details: { title: fields.title } });
  res.status(201).json(await respond(row.id));
});

// Edit a draft, or change status: publish, complete, or return to draft.
campaignsRouter.patch('/:id', requirePermission('campaigns.manage'), async (req, res) => {
  const c = await loadCampaign(req);
  if (!c) return res.status(404).json({ error: 'not_found' });

  const action = str(req.body?.action, 20);
  if (action) {
    const next = { publish: 'published', complete: 'completed', unpublish: 'draft' }[action];
    const allowed = { publish: ['draft'], complete: ['published'], unpublish: ['published'] }[action];
    if (!next || !allowed) return res.status(400).json({ error: 'invalid', message: 'Unknown action.' });
    if (!allowed.includes(c.status)) return res.status(409).json({ error: 'wrong_status', message: `A ${c.status} campaign cannot do that.` });
    if (action === 'publish' && (!c.starts_on || !c.ends_on)) {
      return res.status(400).json({ error: 'invalid', message: 'Set a start and end date before publishing.' });
    }
    await query('UPDATE campaigns SET status = $2, updated_at = now() WHERE id = $1', [c.id, next]);
    const event = { publish: 'Campaign published', complete: 'Campaign completed', unpublish: 'Campaign returned to draft' }[action]!;
    await audit({ ...actor(req), event, category: 'Prevention', details: { title: c.title } });
    if (action === 'publish') {
      await notify(req.user!.orgId, 'campaignUpdates', { title: 'Campaign published', body: `“${c.title}” is now published.`, link: '/programs' }, { exceptUserId: req.user!.id });
    }
    return res.json(await respond(c.id));
  }

  if (c.status !== 'draft') return res.status(409).json({ error: 'wrong_status', message: 'Return the campaign to draft before editing it.' });
  const { fields, errors } = await readCampaign(req);
  if (!fields) return res.status(400).json({ error: 'invalid', fields: errors });
  await query(
    `UPDATE campaigns SET title = $2, category = $3, starts_on = $4, ends_on = $5, audiences = $6, languages = $7,
            resource_ids = $8, updated_at = now() WHERE id = $1`,
    [c.id, fields.title, fields.category, fields.startsOn, fields.endsOn, fields.audiences, fields.languages, fields.resourceIds],
  );
  await audit({ ...actor(req), event: 'Campaign draft updated', category: 'Prevention', details: { title: fields.title } });
  res.json(await respond(c.id));
});

campaignsRouter.delete('/:id', requirePermission('campaigns.manage'), async (req, res) => {
  const c = await loadCampaign(req);
  if (!c) return res.status(404).json({ error: 'not_found' });
  if (c.status !== 'draft') return res.status(409).json({ error: 'wrong_status', message: 'Only drafts can be deleted.' });
  if (c.sessions > 0) return res.status(409).json({ error: 'has_sessions', message: 'Sessions were logged for this campaign, so it is kept.' });
  await query('DELETE FROM campaigns WHERE id = $1', [c.id]);
  await audit({ ...actor(req), event: 'Campaign draft deleted', category: 'Prevention', details: { title: c.title } });
  res.status(204).end();
});

/** Log an awareness session held for a running or ended campaign. */
campaignsRouter.post('/:id/sessions', requirePermission('campaigns.manage'), async (req, res) => {
  const c = await loadCampaign(req);
  if (!c) return res.status(404).json({ error: 'not_found' });
  if (c.status === 'draft') return res.status(409).json({ error: 'wrong_status', message: 'Publish the campaign before logging sessions.' });

  const heldOn = str(req.body?.heldOn, 10);
  const type = str(req.body?.institutionType, 30);
  const code = str(req.body?.institutionCode, 12).toUpperCase();
  const participants = Number(req.body?.participants);
  const modules = Number(req.body?.modulesCompleted);

  const errors: Record<string, string> = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(heldOn) || heldOn > today()) errors.heldOn = 'Choose a date that is not in the future.';
  if (!(institutionTypes as readonly string[]).includes(type)) errors.institutionType = 'Choose an institution type.';
  if (!/^[A-Z]{3}-\d{3}$/.test(code)) errors.institutionCode = 'Use a code like SCH-014, never the institution’s name.';
  if (!Number.isInteger(participants) || participants < 1 || participants > 2000) errors.participants = 'Enter a number from 1 to 2000.';
  if (!Number.isInteger(modules) || modules < 0 || modules > participants) errors.modulesCompleted = 'Enter a number from 0 to the participant count.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'invalid', fields: errors });

  await query(
    `INSERT INTO program_sessions (org_id, campaign_id, held_on, institution_type, institution_code, participants, modules_completed)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [req.user!.orgId, c.id, heldOn, type, code, participants, modules],
  );
  await audit({ ...actor(req), event: 'Awareness session logged', category: 'Prevention', details: { title: c.title, participants } });
  res.status(201).json(await respond(c.id));
});
