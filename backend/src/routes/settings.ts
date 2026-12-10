// /api/settings: organization dashboard defaults, your alert choices, and the
// sign-in policy (read only; set in config.ts).
import { Router } from 'express';

import { audit } from '../audit.ts';
import { config } from '../config.ts';
import { query } from '../db.ts';
import { can, roles } from '../roles.ts';
import { requirePermission } from '../session.ts';
import { actor, provinces, str } from '../util.ts';

export const settingsRouter = Router();

const PERIODS = [7, 30, 90, 365] as const;
const ALL_REGIONS = 'All of Sri Lanka';

/** Alerts a person can choose, with the default when they have not chosen. */
const NOTIFICATIONS = {
  threatAlerts: { label: 'New threat patterns', detail: 'A sharp rise in a scam type or region', default: true },
  caseUpdates: { label: 'Case updates', detail: 'Status changes and handovers on reports you follow', default: true },
  campaignUpdates: { label: 'Campaign activity', detail: 'Campaigns published or ending soon', default: false },
  teamChanges: { label: 'Team changes', detail: 'Invitations accepted, roles changed, access removed', default: true },
  weeklySummary: { label: 'Weekly summary', detail: 'An overview of your organization every Monday', default: false },
} as const;

type NotificationKey = keyof typeof NOTIFICATIONS;
const notificationKeys = Object.keys(NOTIFICATIONS) as NotificationKey[];

function notificationsFrom(saved: Record<string, unknown>) {
  return notificationKeys.map((key) => ({
    key,
    label: NOTIFICATIONS[key].label,
    detail: NOTIFICATIONS[key].detail,
    enabled: typeof saved[key] === 'boolean' ? saved[key] : NOTIFICATIONS[key].default,
  }));
}

async function loadSettings(req: Parameters<typeof actor>[0]) {
  const user = req.user!;
  const [org] = await query<{ default_period_days: number; default_region: string }>(
    'SELECT default_period_days, default_region FROM organizations WHERE id = $1',
    [user.orgId],
  );
  const [me] = await query<{ notification_prefs: Record<string, unknown> }>(
    'SELECT notification_prefs FROM users WHERE id = $1',
    [user.id],
  );
  return {
    organization: {
      defaultPeriodDays: org.default_period_days,
      defaultRegion: org.default_region,
      canEdit: can(user.role, 'settings.manage'),
      periods: PERIODS,
      regions: [ALL_REGIONS, ...provinces],
    },
    notifications: notificationsFrom(me.notification_prefs),
    policy: {
      idleTimeoutMinutes: config.idleTimeoutMinutes,
      sessionHours: config.sessionHours,
      keepSignedInDays: config.keepSignedInDays,
      maxFailedLogins: config.maxFailedLogins,
      lockoutMinutes: config.lockoutMinutes,
      passwordRule: 'At least 10 characters, with letters and numbers',
      roles: Object.values(roles),
    },
  };
}

settingsRouter.get('/', async (req, res) => {
  res.json(await loadSettings(req));
});

settingsRouter.patch('/organization', requirePermission('settings.manage'), async (req, res) => {
  const period = Number(req.body?.defaultPeriodDays);
  const region = str(req.body?.defaultRegion, 60);

  const errors: Record<string, string> = {};
  if (!(PERIODS as readonly number[]).includes(period)) errors.defaultPeriodDays = 'Choose 7, 30, 90 or 365 days.';
  if (region !== ALL_REGIONS && !(provinces as readonly string[]).includes(region)) errors.defaultRegion = 'Choose a province.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'invalid', fields: errors });

  const [before] = await query<{ default_period_days: number; default_region: string }>(
    'SELECT default_period_days, default_region FROM organizations WHERE id = $1',
    [req.user!.orgId],
  );
  const changed = [
    ['defaultPeriodDays', before.default_period_days !== period],
    ['defaultRegion', before.default_region !== region],
  ]
    .filter(([, diff]) => diff)
    .map(([field]) => field);

  if (changed.length) {
    await query(
      'UPDATE organizations SET default_period_days = $2, default_region = $3, updated_at = now() WHERE id = $1',
      [req.user!.orgId, period, region],
    );
    await audit({ ...actor(req), event: 'Organization settings updated', category: 'Settings', details: { changed } });
  }
  res.json(await loadSettings(req));
});

// Your own alert choices: any signed-in person, for themselves only.
settingsRouter.patch('/notifications', async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const update: Partial<Record<NotificationKey, boolean>> = {};
  for (const key of notificationKeys) {
    if (typeof body[key] === 'boolean') update[key] = body[key];
  }
  if (!Object.keys(update).length) return res.status(400).json({ error: 'invalid', message: 'Nothing to change.' });

  await query('UPDATE users SET notification_prefs = notification_prefs || $2::jsonb WHERE id = $1', [
    req.user!.id,
    JSON.stringify(update),
  ]);
  await audit({ ...actor(req), event: 'Notification preferences updated', category: 'Settings', details: update });
  res.json(await loadSettings(req));
});
