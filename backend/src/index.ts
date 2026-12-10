// HashGuard partner API (local). Run with `npm run dev`.
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';

import { config } from './config.ts';
import { pool } from './db.ts';
import { authRouter } from './routes/auth.ts';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
});
app.use('/api/auth', authRouter);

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
