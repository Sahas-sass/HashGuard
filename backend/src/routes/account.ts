// /api/account: the signed-in person's own account (profile details).
import { Router } from 'express';

import { audit } from '../audit.ts';
import { query } from '../db.ts';
import { actor, str } from '../util.ts';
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
