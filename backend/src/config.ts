// Settings from backend/.env (see .env.example).
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch {
  console.warn('backend/.env not found: copy .env.example to .env and set PGPASSWORD.');
}

let jwtSecret = process.env.JWT_SECRET ?? '';
if (jwtSecret.length < 32) {
  // Without a fixed secret everyone is signed out whenever the API restarts.
  console.warn('JWT_SECRET is missing or short: using a random one for this run.');
  jwtSecret = randomBytes(48).toString('hex');
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret,
  /** Signed out after this long without any request. */
  idleTimeoutMinutes: 30,
  /** Longest a session lasts, without and with "Keep me signed in". */
  sessionHours: 8,
  keepSignedInDays: 7,
  /** Wrong passwords allowed per email before a lockout. */
  maxFailedLogins: 5,
  lockoutMinutes: 15,
  /** Shared key the mobile app sends with reports; intake is off when unset. */
  ingestKey: (process.env.INGEST_KEY ?? '').length >= 32 ? process.env.INGEST_KEY! : null,
};
