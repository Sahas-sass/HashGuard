// Signed CSV exports. The last line holds an HMAC-SHA256 of every line above
// it, so `npm run verify-export` can prove a file was not edited afterwards.
import { createHmac } from 'node:crypto';

import type { Response } from 'express';

import { config } from './config.ts';

export const TZ = 'Asia/Colombo';
export const FOOTER_PREFIX = '# Signed HashGuard';

/** Key for export signatures, derived so it differs from the session key. */
const exportKey = () => createHmac('sha256', config.jwtSecret).update('hashguard-audit-export').digest();

export function signExport(body: string): string {
  return createHmac('sha256', exportKey()).update(body).digest('hex');
}

/** Quotes a CSV cell, and defuses cells a spreadsheet would run as a formula. */
export const cell = (v: string | number | null) => {
  const s = v === null ? '' : String(v);
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

/** "2026-12-11 09:14:03" in Sri Lanka time. */
export const stamp = (d: Date) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(d)
    .replace(',', '');

/**
 * Builds and sends a signed CSV. `kind` names it in the footer and file name
 * ("audit export" -> hashguard-audit-2026-12-11.csv). `beforeSend` gets the
 * signature first, so the export can be audit-logged before the file leaves.
 */
export async function sendSignedCsv(
  res: Response,
  { kind, fileStem, header, rows, count }: { kind: string; fileStem: string; header: string[]; rows: (string | number | null)[][]; count: string },
  beforeSend: (signature: string) => Promise<void>,
): Promise<void> {
  const lines = [header.map(cell).join(','), ...rows.map((r) => r.map(cell).join(','))];
  const body = `${lines.join('\r\n')}\r\n`;
  const signature = signExport(body);
  await beforeSend(signature);
  const generated = stamp(new Date());
  const footer = `${FOOTER_PREFIX} ${kind} · ${count} · generated ${generated} · HMAC-SHA256 of every line above: ${signature}\r\n`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="hashguard-${fileStem}-${generated.slice(0, 10)}.csv"`);
  res.setHeader('X-HashGuard-Signature', signature);
  res.setHeader('Cache-Control', 'no-store');
  res.send(body + footer);
}
