// /api/resources: reviewed education materials shared by every partner.
import { Router } from 'express';

import { query } from '../db.ts';
import { requirePermission } from '../session.ts';

export const resourcesRouter = Router();

type ResourceRow = {
  id: string;
  slug: string;
  title: string;
  tag: string;
  audience: string;
  languages: string[];
  minutes: number;
  summary: string;
  body: string[];
  reviewed_at: string;
  campaigns: number;
};

const toResource = (r: ResourceRow) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  tag: r.tag,
  audience: r.audience,
  languages: r.languages,
  minutes: r.minutes,
  summary: r.summary,
  reviewedAt: r.reviewed_at,
  usedInCampaigns: r.campaigns,
});

const SELECT = `SELECT r.*, to_char(r.reviewed_at, 'YYYY-MM-DD') AS reviewed_at,
       (SELECT count(*)::int FROM campaigns c WHERE c.org_id = $1 AND r.id = ANY(c.resource_ids)) AS campaigns
  FROM resources r`;

resourcesRouter.get('/', requirePermission('resources.view'), async (req, res) => {
  const rows = await query<ResourceRow>(`${SELECT} ORDER BY r.title`, [req.user!.orgId]);
  res.json({ resources: rows.map(toResource) });
});

resourcesRouter.get('/:slug', requirePermission('resources.view'), async (req, res) => {
  const [row] = await query<ResourceRow>(`${SELECT} WHERE r.slug = $2`, [req.user!.orgId, String(req.params.slug).slice(0, 80)]);
  if (!row) return res.status(404).json({ error: 'not_found' });
  res.json({ ...toResource(row), body: row.body });
});
