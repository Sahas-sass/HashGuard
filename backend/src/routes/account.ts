// /api/account: the signed-in person's own account (profile and password).
import bcrypt from 'bcryptjs';
import { Router } from 'express';

import { audit } from '../audit.ts';
import { config } from '../config.ts';
import { query } from '../db.ts';
import { actor, passwordProblem, str } from '../util.ts';
import { profile } from './auth.ts';

export const accountRouter = Router();

const LANGUAGES = ['en', 'si', 'ta'] as const;

type AccountRow = {
  status: string;
  created_at: Date;
  password_changed_at: Date | null;
  sessions: number;
};

/** Profile plus the account details shown on the profile page. */
async function account(userId: string) {
  const [row] = await query<AccountRow>(
    `SELECT u.status, u.created_at, u.password_changed_at,
            (SELECT count(*)::int FROM sessions s
              WHERE s.user_id = u.id AND s.revoked_at IS NULL AND s.expires_at > now()) AS sessions
       FROM users u WHERE u.id = $1`,
    [userId],
  );
  return {
    ...(await profile(userId)),
    status: row.status,
    createdAt: row.created_at,
    passwordChangedAt: row.password_changed_at,
    activeSessions: row.sessions,
    timeZone: 'Asia/Colombo',
  };
}

accountRouter.get('/', async (req, res) => {
  res.json(await account(req.user!.id));
});

// Name and language only. The work email is the sign-in identity; an
// Organization Admin changes it by inviting the person again.
accountRouter.patch('/', async (req, res) => {
  const user = req.user!;
  const name = str(req.body?.name, 80);
  const language = str(req.body?.language, 5);

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Enter at least 2 characters.';
  if (!(LANGUAGES as readonly string[]).includes(language)) errors.language = 'Choose English, Sinhala or Tamil.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'invalid', fields: errors });

  const [before] = await query<{ name: string; language: string }>('SELECT name, language FROM users WHERE id = $1', [
    user.id,
  ]);
  const changed = [
    ['name', before.name !== name],
    ['language', before.language !== language],
  ]
    .filter(([, diff]) => diff)
    .map(([field]) => field);

  if (changed.length) {
    await query('UPDATE users SET name = $2, language = $3 WHERE id = $1', [user.id, name, language]);
    await audit({ ...actor(req), event: 'Profile updated', category: 'Account', details: { changed } });
  }
  res.json(await account(user.id));
});

// Changing the password signs out every other session, so a stolen session
// cannot outlive the change. This session stays signed in.
accountRouter.post('/password', async (req, res) => {
  const user = req.user!;
  const current = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const next = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  // Wrong current passwords count toward the same lockout as sign-in, so an
  // open session cannot be used to guess the password.
  const [{ count }] = await query<{ count: number }>(
    `SELECT count(*)::int AS count FROM login_attempts
      WHERE lower(email) = lower($1) AND created_at > now() - make_interval(mins => $2)`,
    [user.email, config.lockoutMinutes],
  );
  if (count >= config.maxFailedLogins) return res.status(429).json({ error: 'locked', minutes: config.lockoutMinutes });

  const [row] = await query<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = $1', [user.id]);
  if (!(await bcrypt.compare(current, row.password_hash))) {
    await query('INSERT INTO login_attempts (email) VALUES (lower($1))', [user.email]);
    await audit({ ...actor(req), event: 'Password change refused: wrong current password', category: 'Account', result: 'Blocked' });
    return res.status(400).json({ error: 'invalid', fields: { currentPassword: 'This is not your current password.' } });
  }
  const problem = passwordProblem(next);
  if (problem) return res.status(400).json({ error: 'invalid', fields: { newPassword: problem } });
  if (await bcrypt.compare(next, row.password_hash)) {
    return res.status(400).json({ error: 'invalid', fields: { newPassword: 'Choose a password different from your current one.' } });
  }

  await query('DELETE FROM login_attempts WHERE lower(email) = lower($1)', [user.email]);
  await query('UPDATE users SET password_hash = $2, password_changed_at = now() WHERE id = $1', [
    user.id,
    await bcrypt.hash(next, 12),
  ]);
  const signedOut = await query(
    'UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND id <> $2 AND revoked_at IS NULL RETURNING id',
    [user.id, user.sessionId],
  );
  await audit({ ...actor(req), event: 'Password changed', category: 'Account', details: { otherSessionsSignedOut: signedOut.length } });
  res.json({ ...(await account(user.id)), otherSessionsSignedOut: signedOut.length });
});
