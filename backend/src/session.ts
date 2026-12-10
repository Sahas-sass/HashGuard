// Sessions: a signed JWT in an httpOnly cookie, backed by a row in `sessions`
// so it can be revoked and can time out when idle.
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { audit } from './audit.ts';
import { config } from './config.ts';
import { query } from './db.ts';
import { can, roles, type Permission, type Role } from './roles.ts';

export const COOKIE = 'hg_session';

export type SessionUser = {
  id: string;
  orgId: string;
  name: string;
  email: string;
  role: Role;
  sessionId: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

export function issueSessionCookie(res: Response, sessionId: string, userId: string, expiresAt: Date, persistent: boolean) {
  const token = jwt.sign({ sid: sessionId }, config.jwtSecret, {
    subject: userId,
    expiresIn: Math.floor((expiresAt.getTime() - Date.now()) / 1000),
    algorithm: 'HS256',
  });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/api',
    // Without "Keep me signed in" the cookie ends when the browser closes.
    ...(persistent ? { expires: expiresAt } : {}),
  });
}

/** Creates a session row for the person and sets the cookie. */
export async function startSession(req: Request, res: Response, userId: string, keepSignedIn: boolean) {
  const expiresAt = new Date(
    Date.now() + (keepSignedIn ? config.keepSignedInDays * 24 : config.sessionHours) * 3_600_000,
  );
  const [session] = await query<{ id: string }>(
    'INSERT INTO sessions (user_id, user_agent, expires_at) VALUES ($1, $2, $3) RETURNING id',
    [userId, String(req.get('user-agent') ?? '').slice(0, 300), expiresAt],
  );
  await query('UPDATE users SET last_active_at = now() WHERE id = $1', [userId]);
  issueSessionCookie(res, session.id, userId, expiresAt, keepSignedIn);
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(COOKIE, { path: '/api' });
}

type SessionRow = {
  session_id: string;
  user_id: string;
  org_id: string;
  name: string;
  email: string;
  role: Role;
  status: string;
  last_seen_at: Date;
  expires_at: Date;
  revoked_at: Date | null;
};

/** Reads the session cookie; on success sets req.user, otherwise answers 401. */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token: unknown = req.cookies?.[COOKIE];
  if (typeof token !== 'string') return res.status(401).json({ error: 'not_signed_in' });

  let sid: string;
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }) as jwt.JwtPayload;
    sid = String(payload.sid);
  } catch {
    clearSessionCookie(res);
    return res.status(401).json({ error: 'session_expired' });
  }

  const [row] = await query<SessionRow>(
    `SELECT s.id AS session_id, s.last_seen_at, s.expires_at, s.revoked_at,
            u.id AS user_id, u.org_id, u.name, u.email, u.role, u.status
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.id = $1`,
    [sid],
  );

  const now = Date.now();
  const idleLimit = config.idleTimeoutMinutes * 60_000;
  if (
    !row ||
    row.revoked_at ||
    row.status !== 'active' ||
    row.expires_at.getTime() <= now ||
    now - row.last_seen_at.getTime() > idleLimit
  ) {
    if (row && !row.revoked_at) await query('UPDATE sessions SET revoked_at = now() WHERE id = $1', [sid]);
    clearSessionCookie(res);
    return res.status(401).json({ error: 'session_expired' });
  }

  // Keep the session alive; write at most once a minute.
  if (now - row.last_seen_at.getTime() > 60_000) {
    await query('UPDATE sessions SET last_seen_at = now() WHERE id = $1', [sid]);
    await query('UPDATE users SET last_active_at = now() WHERE id = $1', [row.user_id]);
  }

  req.user = {
    id: row.user_id,
    orgId: row.org_id,
    name: row.name,
    email: row.email,
    role: row.role,
    sessionId: row.session_id,
  };
  next();
}

/** Answers 403, and logs the attempt, unless the signed-in role has the permission. */
export function requirePermission(permission: Permission) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user!;
    if (can(user.role, permission)) return next();
    await audit({
      orgId: user.orgId,
      actorId: user.id,
      actorRole: roles[user.role],
      event: 'Access attempt blocked',
      category: 'Access control',
      result: 'Blocked',
      details: { permission, path: req.originalUrl },
    });
    res.status(403).json({ error: 'forbidden' });
  };
}
