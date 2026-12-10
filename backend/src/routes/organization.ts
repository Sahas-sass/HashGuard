// /api/organization: the signed-in person's partner organization.
import { Router } from 'express';

import { audit } from '../audit.ts';
import { query } from '../db.ts';
import { requirePermission } from '../session.ts';
import { actor, EMAIL_RE, provinces, str } from '../util.ts';

export const organizationRouter = Router();

type OrgRow = {
  id: string;
  name: string;
  org_type: string;
  focus: string;
  official_email: string;
  contact_number: string;
  region: string;
  about: string;
  verified_at: Date | null;
  created_at: Date;
  updated_at: Date;
  members: number;
};

async function loadOrg(orgId: string) {
  const [o] = await query<OrgRow>(
    `SELECT o.*, (SELECT count(*)::int FROM users u WHERE u.org_id = o.id AND u.status = 'active') AS members
       FROM organizations o WHERE o.id = $1`,
    [orgId],
  );
  return {
    id: o.id,
    name: o.name,
    orgType: o.org_type,
    focus: o.focus,
    officialEmail: o.official_email,
    contactNumber: o.contact_number,
    region: o.region,
    about: o.about,
    verifiedAt: o.verified_at,
    createdAt: o.created_at,
    updatedAt: o.updated_at,
    activeMembers: o.members,
    provinces,
  };
}

organizationRouter.get('/', async (req, res) => {
  res.json(await loadOrg(req.user!.orgId));
});

// Contact details only. Name, type and verification are set when HashGuard
// verifies the partner and cannot be changed here.
organizationRouter.patch('/', requirePermission('org.edit'), async (req, res) => {
  const body = req.body ?? {};
  const officialEmail = str(body.officialEmail, 200);
  const contactNumber = str(body.contactNumber, 40);
  const region = str(body.region, 60);
  const about = str(body.about, 600);

  const errors: Record<string, string> = {};
  if (!EMAIL_RE.test(officialEmail)) errors.officialEmail = 'Enter a valid email address.';
  if (contactNumber && !/^[+()\d\s-]{7,40}$/.test(contactNumber)) errors.contactNumber = 'Use digits, spaces, +, - and brackets only.';
  if (!(provinces as readonly string[]).includes(region.replace(/, Sri Lanka$/, ''))) errors.region = 'Choose a province.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'invalid', fields: errors });

  const regionValue = region.endsWith(', Sri Lanka') ? region : `${region}, Sri Lanka`;
  const before = await loadOrg(req.user!.orgId);
  const changed = (
    [
      ['officialEmail', before.officialEmail, officialEmail],
      ['contactNumber', before.contactNumber, contactNumber],
      ['region', before.region, regionValue],
      ['about', before.about, about],
    ] as const
  )
    .filter(([, a, b]) => a !== b)
    .map(([field]) => field);

  if (changed.length) {
    await query(
      `UPDATE organizations SET official_email = $2, contact_number = $3, region = $4, about = $5, updated_at = now()
        WHERE id = $1`,
      [req.user!.orgId, officialEmail, contactNumber, regionValue, about],
    );
    await audit({
      ...actor(req),
      event: 'Organization profile updated',
      category: 'Organization settings',
      details: { fields: changed },
    });
  }
  res.json(await loadOrg(req.user!.orgId));
});
