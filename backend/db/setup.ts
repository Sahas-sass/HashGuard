// Creates the `hashguard` database if needed, rebuilds its tables from
// schema.sql and fills them with fictional demo data.
// Run with `npm run db:setup`. Everything in the database is replaced.
import { readFileSync } from 'node:fs';

import { createHash, randomBytes } from 'node:crypto';

import bcrypt from 'bcryptjs';
import pg from 'pg';

import '../src/config.ts';

const DEMO_PASSWORD = 'HashGuard@2026';
const database = process.env.PGDATABASE ?? 'hashguard';

if (!/^[a-z_][a-z0-9_]*$/.test(database)) throw new Error(`Unexpected database name: ${database}`);

// 1. Create the database (connect to the default `postgres` one to do it).
const admin = new pg.Client({ database: 'postgres' });
await admin.connect();
const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
if (exists.rowCount === 0) {
  await admin.query(`CREATE DATABASE ${database}`);
  console.log(`Created database ${database}`);
}
await admin.end();

// 2. Rebuild the tables and seed them in one transaction.
const db = new pg.Client({ database });
let inviteLink = '';
await db.connect();
try {
  await db.query('BEGIN');
  await db.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

  const { rows: [org] } = await db.query<{ id: string }>(
    `INSERT INTO organizations (name, org_type, focus, official_email, contact_number, region, about, verified_at, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [
      'SafeNet Lanka Foundation',
      'NGO / Child-protection',
      'Non-governmental organization · Child & digital safety',
      'partners@safenet-demo.org',
      '+94 11 000 0000 (fictional)',
      'Western Province, Sri Lanka',
      'A fictional demonstration organization coordinating digital-safety education and non-identifying support programs for communities in Sri Lanka.',
      '2024-08-20T09:00:00+05:30',
      '2024-08-14T09:00:00+05:30',
    ],
  );

  const hash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const people = [
    ['Dinithi N.', 'dinithi@safenet-demo.org', 'program_coordinator', 'active', hash],
    ['Malith R.', 'malith@safenet-demo.org', 'org_admin', 'active', hash],
    ['Ayesha K.', 'ayesha@safenet-demo.org', 'response_liaison', 'active', hash],
    ['Tharindu P.', 'tharindu@safenet-demo.org', 'education_officer', 'invited', null],
    ['Nimal S.', 'viewer@safenet-demo.org', 'viewer', 'active', hash],
  ] as const;
  const ids: Record<string, string> = {};
  for (const [name, email, role, status, passwordHash] of people) {
    const { rows: [u] } = await db.query<{ id: string }>(
      `INSERT INTO users (org_id, name, email, password_hash, role, status, password_changed_at)
       VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $4::text IS NULL THEN NULL ELSE now() - interval '42 days' END)
       RETURNING id`,
      [org.id, name, email, passwordHash, role, status],
    );
    ids[role] = u.id;
  }

  // Tharindu has an open invitation, so the invite flow can be shown.
  const inviteToken = randomBytes(32).toString('base64url');
  await db.query(
    `UPDATE users SET invite_token_hash = $2, invite_expires_at = now() + interval '7 days', invited_by = $3 WHERE id = $1`,
    [ids.education_officer, createHash('sha256').update(inviteToken).digest('hex'), ids.org_admin],
  );
  inviteLink = `http://localhost:5173/invite/${inviteToken}`;

  // Earlier activity, so the audit log is not empty on first open.
  const history = [
    ['Team invitation sent', 'org_admin', 'Organization Admin', '2024-11-17T14:06:00+05:30', 'Team management', 'Success'],
    ['Member permissions changed', 'org_admin', 'Organization Admin', '2024-11-18T11:22:00+05:30', 'Access control', 'Success'],
    ['Analytics PDF exported', 'program_coordinator', 'Program Coordinator', '2024-11-18T16:40:00+05:30', 'Data export', 'Success'],
    ['Invalid access attempt blocked', 'viewer', 'Viewer', '2024-11-16T19:31:00+05:30', 'Access control', 'Blocked'],
    ['Report status updated', 'response_liaison', 'Response Liaison', '2024-11-19T08:52:00+05:30', 'Report workflow', 'Success'],
  ] as const;
  for (const [event, roleKey, roleLabel, at, category, result] of history) {
    await db.query(
      `INSERT INTO audit_events (org_id, actor_id, actor_role, event, category, result, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [org.id, ids[roleKey], roleLabel, event, category, result, at],
    );
  }

  await db.query('COMMIT');
} catch (err) {
  await db.query('ROLLBACK');
  throw err;
} finally {
  await db.end();
}

console.log(`Database ${database} is ready.`);
console.log(`Invite link for Tharindu (Education Officer): ${inviteLink}`);
console.log(`Demo sign-in: dinithi@safenet-demo.org (or malith@ for Organization Admin) / ${DEMO_PASSWORD}`);
