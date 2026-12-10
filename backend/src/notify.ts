// In-portal notifications. Each person only gets the kinds they left on in
// Settings; the text never names a person or describes a case.
import { query } from './db.ts';
import { permissions, type Permission } from './roles.ts';

/** Alerts a person can choose, with the default when they have not chosen. */
export const NOTIFICATIONS = {
  threatAlerts: { label: 'New threat patterns', detail: 'A sharp rise in a scam type or region', default: true },
  caseUpdates: { label: 'Case updates', detail: 'Status changes and handovers on reports you follow', default: true },
  campaignUpdates: { label: 'Campaign activity', detail: 'Campaigns published or ending soon', default: false },
  teamChanges: { label: 'Team changes', detail: 'Invitations accepted, roles changed, access removed', default: true },
  weeklySummary: { label: 'Weekly summary', detail: 'An overview of your organization every Monday', default: false },
} as const;

export type NotificationKey = keyof typeof NOTIFICATIONS;
export const notificationKeys = Object.keys(NOTIFICATIONS) as NotificationKey[];

/**
 * Sends a notification to every active member of an organization who wants
 * this kind and whose role has `permission` (when given), except
 * `exceptUserId` (usually the person who caused it).
 */
export async function notify(
  orgId: string,
  kind: NotificationKey,
  { title, body, link }: { title: string; body: string; link?: string },
  { exceptUserId, permission }: { exceptUserId?: string; permission?: Permission } = {},
) {
  const fallback = NOTIFICATIONS[kind].default;
  const allowed: readonly string[] | null = permission ? permissions[permission] : null;
  await query(
    `INSERT INTO notifications (user_id, kind, title, body, link)
     SELECT id, $2, $3, $4, $5 FROM users
      WHERE org_id = $1 AND status = 'active' AND id IS DISTINCT FROM $6
        AND COALESCE((notification_prefs ->> $2)::boolean, $7)
        AND ($8::text[] IS NULL OR role = ANY($8))`,
    [orgId, kind, title, body, link ?? null, exceptUserId ?? null, fallback, allowed],
  );
}

/** Sends a notification to one person, if they want this kind. */
export async function notifyUser(userId: string, kind: NotificationKey, { title, body, link }: { title: string; body: string; link?: string }) {
  await query(
    `INSERT INTO notifications (user_id, kind, title, body, link)
     SELECT id, $2, $3, $4, $5 FROM users
      WHERE id = $1 AND status = 'active' AND COALESCE((notification_prefs ->> $2)::boolean, $6)`,
    [userId, kind, title, body, link ?? null, NOTIFICATIONS[kind].default],
  );
}
