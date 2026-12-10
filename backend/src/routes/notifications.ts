// /api/notifications: the signed-in person's own notifications.
import { Router } from 'express';

import { query } from '../db.ts';

export const notificationsRouter = Router();

type Row = { id: string; kind: string; title: string; body: string; link: string | null; created_at: Date; read_at: Date | null };

notificationsRouter.get('/', async (req, res) => {
  const rows = await query<Row>(
    'SELECT id, kind, title, body, link, created_at, read_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
    [req.user!.id],
  );
  res.json({
    notifications: rows.map((n) => ({
      id: n.id,
      kind: n.kind,
      title: n.title,
      body: n.body,
      link: n.link,
      createdAt: n.created_at,
      read: n.read_at !== null,
    })),
    unread: rows.filter((n) => !n.read_at).length,
  });
});

notificationsRouter.get('/unread', async (req, res) => {
  const [r] = await query<{ n: number }>('SELECT count(*)::int AS n FROM notifications WHERE user_id = $1 AND read_at IS NULL', [req.user!.id]);
  res.json({ unread: r.n });
});

notificationsRouter.post('/read-all', async (req, res) => {
  await query('UPDATE notifications SET read_at = now() WHERE user_id = $1 AND read_at IS NULL', [req.user!.id]);
  res.status(204).end();
});

notificationsRouter.post('/:id/read', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id)) return res.status(404).json({ error: 'not_found' });
  await query('UPDATE notifications SET read_at = coalesce(read_at, now()) WHERE id = $1 AND user_id = $2', [id, req.user!.id]);
  res.status(204).end();
});
