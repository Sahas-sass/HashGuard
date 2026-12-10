// Fictional audit history for the last 90 days, so the audit log, its
// filters and its export have something realistic to show. Event names and
// categories match what the API writes (see src/routes).
import type pg from 'pg';

import { roles, type Role } from '../src/roles.ts';
import { random, type Ids, type Member } from './demo-data.ts';

const rand = random(90210);
const DAY = 86_400_000;
const STATUSES = ['awaiting_review', 'in_progress', 'submitted', 'awaiting_external', 'resolved'] as const;
const AUTHORITIES = ['Sri Lanka CERT', 'National Child Protection Authority', 'Sri Lanka Police'] as const;
const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const fakeRef = () => `HG-26-${Array.from({ length: 6 }, () => REF_CHARS[Math.floor(rand() * REF_CHARS.length)]).join('')}`;

type Row = { org: string | null; actor: string | null; role: string | null; event: string; category: string; result: 'Success' | 'Blocked'; details: object; at: Date };

/** What each role tends to do on a working day: [event, category, chance per day]. */
const routine: Record<Role, readonly (readonly [string, string, number])[]> = {
  org_admin: [
    ['Report status updated', 'Report workflow', 0.35],
    ['Audit log exported', 'Data export', 0.04],
    ['Analytics export downloaded', 'Data export', 0.08],
    ['Organization settings updated', 'Settings', 0.02],
  ],
  program_coordinator: [
    ['Analytics export downloaded', 'Data export', 0.15],
    ['Awareness session logged', 'Prevention', 0.3],
    ['Campaign draft updated', 'Prevention', 0.06],
  ],
  response_liaison: [
    ['Report status updated', 'Report workflow', 0.9],
    ['Report status updated', 'Report workflow', 0.6],
    ['Case handed over to authority', 'Report workflow', 0.25],
    ['Reports summary exported', 'Data export', 0.05],
  ],
  education_officer: [['Awareness session logged', 'Prevention', 0.35]],
  viewer: [['Access attempt blocked', 'Access control', 0.03]],
};

function details(event: string): object {
  if (event === 'Report status updated') {
    const i = Math.floor(rand() * 3);
    return { ref: fakeRef(), from: STATUSES[i === 2 ? 3 : i], to: STATUSES[i === 2 ? 4 : i + 1] };
  }
  if (event === 'Case handed over to authority') {
    return { ref: fakeRef(), from: 'in_progress', to: 'submitted', authority: AUTHORITIES[Math.floor(rand() * 3)] };
  }
  if (event === 'Analytics export downloaded') return { days: [7, 30, 90][Math.floor(rand() * 3)] };
  if (event === 'Awareness session logged') return { participants: 18 + Math.floor(rand() * 60) };
  if (event === 'Access attempt blocked') return { page: ['Threat Intelligence', 'Reports & Cases', 'Activity & Audit Logs'][Math.floor(rand() * 3)] };
  return {};
}

function orgHistory(org: string, members: Member[], now: number, disabledDaysAgo: number): Row[] {
  const rows: Row[] = [];
  for (let daysAgo = 90; daysAgo >= 1; daysAgo--) {
    const weekday = new Date(now - daysAgo * DAY).getUTCDay();
    const working = weekday !== 0 && weekday !== 6;
    for (const m of members) {
      if (m.status === 'invited') continue;
      if (m.status === 'disabled' && daysAgo < disabledDaysAgo) continue;
      if (rand() > (working ? 0.8 : 0.12)) continue;
      const role = m.role as Role;
      const label = roles[role];
      // A working day: sign in mid-morning, act during the day, sometimes sign out.
      const start = now - daysAgo * DAY + (3 + rand() * 3) * 3_600_000;
      let t = start;
      const add = (event: string, category: string, result: Row['result'] = 'Success', d: object = {}) => {
        rows.push({ org, actor: m.id, role: label, event, category, result, details: d, at: new Date(t) });
        t += (10 + rand() * 90) * 60_000;
      };
      add('Successful sign in', 'Authentication');
      for (const [event, category, chance] of routine[role]) {
        if (rand() < chance) add(event, category, event === 'Access attempt blocked' ? 'Blocked' : 'Success', details(event));
      }
      if (rand() < 0.55) add('Signed out', 'Authentication');
    }
    // Now and then someone mistypes a password.
    if (rand() < 0.12) {
      const m = members[Math.floor(rand() * members.length)]!;
      if (m.status === 'active') {
        rows.push({ org, actor: m.id, role: roles[m.role as Role], event: 'Failed sign-in attempt', category: 'Authentication', result: 'Blocked', details: {}, at: new Date(now - daysAgo * DAY + 2.5 * 3_600_000) });
      }
    }
  }
  return rows;
}

export async function seedAudit(db: pg.Client, ids: Ids) {
  const now = Date.now();
  const admin = ids.users.org_admin!;
  const disabled = ids.members.find((m) => m.status === 'disabled');
  const once = (daysAgo: number, actor: string, role: string, event: string, category: string, d: object = {}, result: Row['result'] = 'Success'): Row => ({
    org: ids.safenet, actor, role, event, category, result, details: d, at: new Date(now - daysAgo * DAY),
  });

  const rows: Row[] = [
    ...orgHistory(ids.safenet, ids.members, now, 61),
    ...orgHistory(ids.schools, ids.schoolMembers, now, 0),
    // One-off events that explain the current state of the team.
    ...(disabled ? [once(61, admin, roles.org_admin, 'Member access disabled', 'Access control', { member: disabled.id })] : []),
    once(44, admin, roles.org_admin, 'Member permissions changed', 'Access control', { member: ids.users.education_officer, from: 'Viewer', to: 'Education Officer' }),
    once(42, ids.users.program_coordinator!, roles.program_coordinator, 'Password changed', 'Account', { otherSessionsSignedOut: 1 }),
    once(30, admin, roles.org_admin, 'Organization profile updated', 'Organization settings', { changed: ['about'] }),
    once(9.2, ids.users.viewer!, roles.viewer, 'Sign-in locked after repeated failures', 'Authentication', {}, 'Blocked'),
    once(3, admin, roles.org_admin, 'Team invitation sent', 'Team management', { role: 'Education Officer' }),
    once(0.4, ids.users.response_liaison!, roles.response_liaison, 'Successful sign in', 'Authentication'),
    once(0.3, admin, roles.org_admin, 'Successful sign in', 'Authentication'),
    once(0.25, ids.users.program_coordinator!, roles.program_coordinator, 'Successful sign in', 'Authentication'),
    // A sign-in attempt for an email nobody has (no organization).
    { org: null, actor: null, role: null, event: 'Failed sign-in attempt', category: 'Authentication', result: 'Blocked' as const, details: {}, at: new Date(now - 12 * DAY) },
  ].sort((a, b) => a.at.getTime() - b.at.getTime());

  for (let i = 0; i < rows.length; i += 1000) {
    const b = rows.slice(i, i + 1000);
    await db.query(
      `INSERT INTO audit_events (org_id, actor_id, actor_role, event, category, result, details, created_at)
       SELECT * FROM unnest($1::uuid[], $2::uuid[], $3::text[], $4::text[], $5::text[], $6::text[], $7::jsonb[], $8::timestamptz[])`,
      [b.map((r) => r.org), b.map((r) => r.actor), b.map((r) => r.role), b.map((r) => r.event), b.map((r) => r.category),
        b.map((r) => r.result), b.map((r) => JSON.stringify(r.details)), b.map((r) => r.at)],
    );
  }
  return rows.length;
}
