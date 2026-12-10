// /api/team: members of the signed-in person's organization, invitations and
// role changes. Every query is limited to that organization.
import { Router, type Request } from 'express';

import { audit } from '../audit.ts';
import { query } from '../db.ts';
import { permissionsFor, roles, type Role } from '../roles.ts';
import { requirePermission } from '../session.ts';
import { notify, notifyUser } from '../notify.ts';
import { actor, EMAIL_RE, isUuid, newToken, str } from '../util.ts';

export const teamRouter = Router();

const INVITE_DAYS = 7;

/** What each role is for, shown in Roles & permissions. */
const roleSummaries: Record<Role, string> = {
  org_admin: 'Full organization access',
  program_coordinator: 'Campaigns, analytics',
  response_liaison: 'Reports, threat insights',
  education_officer: 'Programs, resources',
  viewer: 'Read-only analytics',
};

type MemberRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'active' | 'invited' | 'disabled';
  last_active_at: Date | null;
  invite_expires_at: Date | null;
  created_at: Date;
};

function toMember(m: MemberRow, selfId: string) {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    roleLabel: roles[m.role],
    permissions: roleSummaries[m.role],
    status: m.status,
    lastActiveAt: m.last_active_at,
    inviteExpiresAt: m.invite_expires_at,
    createdAt: m.created_at,
    isSelf: m.id === selfId,
  };
}

const MEMBER_COLUMNS = 'id, name, email, role, status, last_active_at, invite_expires_at, created_at';

async function findMember(req: Request): Promise<MemberRow | undefined> {
  const [m] = await query<MemberRow>(`SELECT ${MEMBER_COLUMNS} FROM users WHERE id = $1 AND org_id = $2`, [
    req.params.id,
    req.user!.orgId,
  ]);
  return m;
}

function inviteUrl(req: Request, token: string): string {
  // The dashboard's own origin when called through it, else the dev server.
  const origin = req.get('origin') ?? 'http://localhost:5173';
  return `${origin}/invite/${token}`;
}

teamRouter.get('/roles', (_req, res) => {
  res.json(
    (Object.keys(roles) as Role[]).map((role) => ({
      role,
      label: roles[role],
      summary: roleSummaries[role],
      permissions: permissionsFor(role),
    })),
  );
});

teamRouter.get('/', requirePermission('team.view'), async (req, res) => {
  const rows = await query<MemberRow>(
    `SELECT ${MEMBER_COLUMNS} FROM users WHERE org_id = $1
      ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'invited' THEN 1 ELSE 2 END, name`,
    [req.user!.orgId],
  );
  res.json(rows.map((m) => toMember(m, req.user!.id)));
});

teamRouter.post('/invite', requirePermission('team.manage'), async (req, res) => {
  const name = str(req.body?.name, 80);
  const email = str(req.body?.email, 200).toLowerCase();
  const role = str(req.body?.role, 40) as Role;

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Enter the member’s name.';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid work email.';
  if (!(role in roles)) errors.role = 'Choose a role.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'invalid', fields: errors });

  const [taken] = await query('SELECT 1 FROM users WHERE lower(email) = $1', [email]);
  if (taken) return res.status(409).json({ error: 'invalid', fields: { email: 'This email already has a HashGuard account.' } });

  const { token, hash } = newToken();
  const [m] = await query<MemberRow>(
    `INSERT INTO users (org_id, name, email, role, status, invite_token_hash, invite_expires_at, invited_by)
     VALUES ($1, $2, $3, $4, 'invited', $5, now() + make_interval(days => $6), $7)
     RETURNING ${MEMBER_COLUMNS}`,
    [req.user!.orgId, name, email, role, hash, INVITE_DAYS, req.user!.id],
  );
  await audit({
    ...actor(req),
    event: 'Team invitation sent',
    category: 'Team management',
    details: { member: m.id, role },
  });
  // No email server in the local build: the admin copies the link instead.
  res.status(201).json({ member: toMember(m, req.user!.id), inviteUrl: inviteUrl(req, token) });
});

teamRouter.post('/:id/resend-invite', requirePermission('team.manage'), async (req, res) => {
  if (!isUuid(req.params.id as string)) return res.status(404).json({ error: 'not_found' });
  const m = await findMember(req);
  if (!m) return res.status(404).json({ error: 'not_found' });
  if (m.status !== 'invited') return res.status(409).json({ error: 'not_invited' });

  const { token, hash } = newToken();
  const [updated] = await query<MemberRow>(
    `UPDATE users SET invite_token_hash = $2, invite_expires_at = now() + make_interval(days => $3)
      WHERE id = $1 RETURNING ${MEMBER_COLUMNS}`,
    [m.id, hash, INVITE_DAYS],
  );
  await audit({ ...actor(req), event: 'Team invitation renewed', category: 'Team management', details: { member: m.id } });
  res.json({ member: toMember(updated, req.user!.id), inviteUrl: inviteUrl(req, token) });
});

// Change a member's role, or turn their access off and on.
teamRouter.patch('/:id', requirePermission('team.manage'), async (req, res) => {
  if (!isUuid(req.params.id as string)) return res.status(404).json({ error: 'not_found' });
  const m = await findMember(req);
  if (!m) return res.status(404).json({ error: 'not_found' });
  // Nobody changes their own access. This also keeps at least one active admin.
  if (m.id === req.user!.id) return res.status(409).json({ error: 'self_change' });

  const role = req.body?.role === undefined ? m.role : (str(req.body.role, 40) as Role);
  const status = req.body?.status === undefined ? m.status : str(req.body.status, 20);
  if (!(role in roles)) return res.status(400).json({ error: 'invalid', fields: { role: 'Choose a role.' } });
  if (status !== m.status && !(['active', 'disabled'].includes(status) && m.status !== 'invited')) {
    return res.status(400).json({ error: 'invalid', fields: { status: 'Invited members cannot be enabled or disabled.' } });
  }

  const [updated] = await query<MemberRow>(
    `UPDATE users SET role = $2, status = $3 WHERE id = $1 RETURNING ${MEMBER_COLUMNS}`,
    [m.id, role, status],
  );
  if (role !== m.role) {
    await audit({
      ...actor(req),
      event: 'Member permissions changed',
      category: 'Access control',
      details: { member: m.id, from: roles[m.role], to: roles[role] },
    });
    await notifyUser(m.id, 'teamChanges', {
      title: 'Your role changed',
      body: `Your role is now ${roles[role]}. What you can see and do in the portal has changed.`,
      link: '/profile',
    });
  }
  if (status !== m.status) {
    if (status === 'disabled') {
      await query('UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL', [m.id]);
    }
    await audit({
      ...actor(req),
      event: status === 'disabled' ? 'Member access disabled' : 'Member access restored',
      category: 'Access control',
      details: { member: m.id },
    });
    await notify(
      req.user!.orgId,
      'teamChanges',
      {
        title: status === 'disabled' ? 'Member access disabled' : 'Member access restored',
        body: `A ${roles[m.role]}’s access to the portal was ${status === 'disabled' ? 'disabled' : 'restored'}.`,
        link: '/team',
      },
      { exceptUserId: req.user!.id, permission: 'team.view' },
    );
  }
  res.json(toMember(updated, req.user!.id));
});

// Withdraw an invitation that has not been accepted.
teamRouter.delete('/:id', requirePermission('team.manage'), async (req, res) => {
  if (!isUuid(req.params.id as string)) return res.status(404).json({ error: 'not_found' });
  const m = await findMember(req);
  if (!m) return res.status(404).json({ error: 'not_found' });
  if (m.status !== 'invited') return res.status(409).json({ error: 'not_invited' });
  await query('DELETE FROM users WHERE id = $1', [m.id]);
  await audit({ ...actor(req), event: 'Team invitation withdrawn', category: 'Team management', details: { role: roles[m.role] } });
  res.status(204).end();
});
