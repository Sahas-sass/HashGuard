// HashGuard partner API (local). Run with `npm run dev`.
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';

import { config } from './config.ts';
import { pool } from './db.ts';
import { accountRouter } from './routes/account.ts';
import { analyticsRouter } from './routes/analytics.ts';
import { auditRouter } from './routes/audit.ts';
import { campaignsRouter } from './routes/campaigns.ts';
import { authRouter } from './routes/auth.ts';
import { ingestRouter } from './routes/ingest.ts';
import { notificationsRouter } from './routes/notifications.ts';
import { organizationRouter } from './routes/organization.ts';
import { reportsRouter } from './routes/reports.ts';
import { resourcesRouter } from './routes/resources.ts';
import { settingsRouter } from './routes/settings.ts';
import { teamRouter } from './routes/team.ts';
import { requireAuth } from './session.ts';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
});
app.use('/api/auth', authRouter);
app.use('/api/ingest', ingestRouter);
app.use('/api/account', requireAuth, accountRouter);
app.use('/api/analytics', requireAuth, analyticsRouter);
app.use('/api/organization', requireAuth, organizationRouter);
app.use('/api/team', requireAuth, teamRouter);
app.use('/api/audit', requireAuth, auditRouter);
app.use('/api/reports', requireAuth, reportsRouter);
app.use('/api/campaigns', requireAuth, campaignsRouter);
app.use('/api/resources', requireAuth, resourcesRouter);
app.use('/api/notifications', requireAuth, notificationsRouter);
app.use('/api/settings', requireAuth, settingsRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'not_found' });
});

// Errors never reach the browser in detail.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'server_error' });
});

app.listen(config.port, () => {
  console.log(`HashGuard API on http://localhost:${config.port}`);
});
