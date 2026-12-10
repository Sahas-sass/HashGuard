// Small helpers shared by the routes.
import { createHash, randomBytes } from 'node:crypto';

import type { Request } from 'express';

import type { AuditEntry } from './audit.ts';
import { roles } from './roles.ts';

/** Who is acting, for audit entries. */
export function actor(req: Request): Pick<AuditEntry, 'orgId' | 'actorId' | 'actorRole'> {
  const user = req.user!;
  return { orgId: user.orgId, actorId: user.id, actorRole: roles[user.role] };
}

/** A random token for a link, and the hash that is stored instead of it. */
export function newToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: hashToken(token) };
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Returns a reason when the password is too weak, otherwise null. */
export function passwordProblem(password: string): string | null {
  if (password.length < 10) return 'Use at least 10 characters.';
  if (password.length > 200) return 'Use at most 200 characters.';
  if (!/[a-z]/i.test(password) || !/\d/.test(password)) return 'Use both letters and numbers.';
  return null;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function str(value: unknown, max = 300): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export const provinces = [
  'Western Province',
  'Central Province',
  'Southern Province',
  'Northern Province',
  'Eastern Province',
  'North Western Province',
  'North Central Province',
  'Uva Province',
  'Sabaragamuwa Province',
] as const;

export const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);
