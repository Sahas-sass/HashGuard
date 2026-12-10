// /api/auth: sign in, sign out and the signed-in person.
import bcrypt from 'bcryptjs';
import { Router } from 'express';

import { audit } from '../audit.ts';
import { config } from '../config.ts';
import { query } from '../db.ts';
import { notify } from '../notify.ts';
import { permissionsFor, roles, type Role } from '../roles.ts';
import { clearSessionCookie, requireAuth, startSession } from '../session.ts';
import { hashToken, passwordProblem, str } from '../util.ts';

export const authRouter = Router();

// Compared against when the email is unknown, so a wrong email takes as long
// as a wrong password and does not reveal which emails have accounts.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

type LoginRow = {
  id: string;
  org_id: string;
  password_hash: string | null;
  role: Role;
  status: string;
};

authRouter.post('/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const keepSignedIn = req.body?.keepSignedIn === true;
  if (!email || !password) return res.status(400).json({ error: 'missing_credentials' });

  const [{ count }] = await query<{ count: number }>(
    `SELECT count(*)::int AS count FROM login_attempts
      WHERE lower(email) = $1 AND created_at > now() - make_interval(mins => $2)`,
    [email, config.lockoutMinutes],
  );
  const [user] = await query<LoginRow>(
    'SELECT id, org_id, password_hash, role, status FROM users WHERE lower(email) = $1',
    [email],
  );

  if (count >= config.maxFailedLogins) {
    await audit({
      orgId: user?.org_id ?? null,
      actorId: user?.id,
      actorRole: user ? roles[user.role] : null,
      event: 'Sign-in locked after repeated failures',
      category: 'Authentication',
      result: 'Blocked',
    });
    return res.status(429).json({ error: 'locked', minutes: config.lockoutMinutes });
  }

  const passwordOk = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !passwordOk || user.status !== 'active') {
    await query('INSERT INTO login_attempts (email) VALUES ($1)', [email]);
    await audit({
      orgId: user?.org_id ?? null,
      actorId: user?.id,
      actorRole: user ? roles[user.role] : null,
      event: 'Failed sign-in attempt',
      category: 'Authentication',
      result: 'Blocked',
    });
    return res.status(401).json({ error: 'invalid_credentials' });
  }

  await query('DELETE FROM login_attempts WHERE lower(email) = $1', [email]);
  await audit({
    orgId: user.org_id,
    actorId: user.id,
    actorRole: roles[user.role],
    event: 'Successful sign in',
    category: 'Authentication',
  });

  await startSession(req, res, user.id, keepSignedIn);
  res.json(await profile(user.id));
});

authRouter.post('/logout', requireAuth, async (req, res) => {
  const user = req.user!;
  await query('UPDATE sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL', [user.sessionId]);
  await audit({
    orgId: user.orgId,
    actorId: user.id,
    actorRole: roles[user.role],
    event: 'Signed out',
    category: 'Authentication',
  });
  clearSessionCookie(res);
  res.status(204).end();
});

authRouter.get('/me', requireAuth, async (req, res) => {
  res.json(await profile(req.user!.id));
});

// Invitations: the link from Team Members carries a one-time token.

type InviteRow = { id: string; org_id: string; name: string; email: string; role: Role; org_name: string };

async function findInvite(token: string): Promise<InviteRow | undefined> {
  if (!token) return undefined;
  const [row] = await query<InviteRow>(
    `SELECT u.id, u.org_id, u.name, u.email, u.role, o.name AS org_name
       FROM users u JOIN organizations o ON o.id = u.org_id
      WHERE u.invite_token_hash = $1 AND u.status = 'invited' AND u.invite_expires_at > now()`,
    [hashToken(token)],
  );
  return row;
}

authRouter.get('/invite/:token', async (req, res) => {
  const invite = await findInvite(req.params.token);
  if (!invite) return res.status(404).json({ error: 'invite_invalid' });
  res.json({ name: invite.name, email: invite.email, roleLabel: roles[invite.role], organization: invite.org_name });
});

authRouter.post('/invite/accept', async (req, res) => {
  const invite = await findInvite(str(req.body?.token, 100));
  if (!invite) return res.status(404).json({ error: 'invite_invalid' });
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ error: 'weak_password', message: problem });

  await query(
    `UPDATE users SET password_hash = $2, status = 'active', password_changed_at = now(),
                      invite_token_hash = NULL, invite_expires_at = NULL
      WHERE id = $1`,
    [invite.id, await bcrypt.hash(password, 12)],
  );
  await audit({
    orgId: invite.org_id,
    actorId: invite.id,
    actorRole: roles[invite.role],
    event: 'Invitation accepted',
    category: 'Team management',
  });
  await notify(
    invite.org_id,
    'teamChanges',
    { title: 'Invitation accepted', body: `A new ${roles[invite.role]} joined your organization.`, link: '/team' },
    { exceptUserId: invite.id, permission: 'team.view' },
  );
  await startSession(req, res, invite.id, false);
  res.json(await profile(invite.id));
});

type ProfileRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  language: string;
  org_id: string;
  org_name: string;
};

/** The signed-in person as the dashboard sees them. */
export async function profile(userId: string) {
  const [u] = await query<ProfileRow>(
    `SELECT u.id, u.name, u.email, u.role, u.language, o.id AS org_id, o.name AS org_name
       FROM users u JOIN organizations o ON o.id = u.org_id
      WHERE u.id = $1`,
    [userId],
  );
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    roleLabel: roles[u.role],
    language: u.language,
    organization: { id: u.org_id, name: u.org_name },
    permissions: permissionsFor(u.role),
  };
}
