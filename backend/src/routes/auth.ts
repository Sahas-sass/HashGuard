// /api/auth: sign in, sign out and the signed-in person.
import bcrypt from 'bcryptjs';
import { Router } from 'express';

import { audit } from '../audit.ts';
import { config } from '../config.ts';
import { query } from '../db.ts';
import { permissionsFor, roles, type Role } from '../roles.ts';
import { clearSessionCookie, issueSessionCookie, requireAuth } from '../session.ts';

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

  const expiresAt = new Date(
    Date.now() + (keepSignedIn ? config.keepSignedInDays * 24 : config.sessionHours) * 3_600_000,
  );
  const [session] = await query<{ id: string }>(
    'INSERT INTO sessions (user_id, user_agent, expires_at) VALUES ($1, $2, $3) RETURNING id',
    [user.id, String(req.get('user-agent') ?? '').slice(0, 300), expiresAt],
  );
  await query('UPDATE users SET last_active_at = now() WHERE id = $1', [user.id]);
  await query('DELETE FROM login_attempts WHERE lower(email) = $1', [email]);
  await audit({
    orgId: user.org_id,
    actorId: user.id,
    actorRole: roles[user.role],
    event: 'Successful sign in',
    category: 'Authentication',
  });

  issueSessionCookie(res, session.id, user.id, expiresAt, keepSignedIn);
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
async function profile(userId: string) {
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
