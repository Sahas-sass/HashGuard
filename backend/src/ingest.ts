// Validation for reports sent by the HashGuard mobile app. The zero-image
// rule is enforced here: a report may carry ONLY these fields. Anything else
// (an image, a hash, message text, a name, a location) makes the whole
// request fail, so it can never be stored by mistake.
import { categories, channels, platforms, provinces } from './taxonomy.ts';

export const INGEST_FIELDS = ['category', 'platform', 'province', 'channel'] as const;

export type IngestReport = {
  category: (typeof categories)[number];
  platform: (typeof platforms)[number];
  province: (typeof provinces)[number];
  channel: (typeof channels)[number];
};

export type IngestResult = { ok: true; report: IngestReport } | { ok: false; error: string; field?: string };

export function readIngest(body: unknown): IngestResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'expected_object' };
  const data = body as Record<string, unknown>;

  const extra = Object.keys(data).find((k) => !(INGEST_FIELDS as readonly string[]).includes(k));
  if (extra) return { ok: false, error: 'unexpected_field', field: extra };

  const pick = <T extends string>(key: string, allowed: readonly T[], fallback?: T): T | undefined => {
    const v = data[key];
    if (v === undefined && fallback) return fallback;
    return typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;
  };
  const category = pick('category', categories);
  if (!category) return { ok: false, error: 'invalid_value', field: 'category' };
  const platform = pick('platform', platforms);
  if (!platform) return { ok: false, error: 'invalid_value', field: 'platform' };
  const province = pick('province', provinces);
  if (!province) return { ok: false, error: 'invalid_value', field: 'province' };
  const channel = pick('channel', channels, 'Mobile app');
  if (!channel) return { ok: false, error: 'invalid_value', field: 'channel' };

  return { ok: true, report: { category, platform, province, channel } };
}
