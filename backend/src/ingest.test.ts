import { describe, expect, it } from 'vitest';

import { readIngest } from './ingest.ts';

const good = { category: 'Image-based abuse', platform: 'Messaging platforms', province: 'Uva Province' };

describe('readIngest (zero-image intake)', () => {
  it('accepts a category, platform and province, defaulting the channel', () => {
    expect(readIngest(good)).toEqual({ ok: true, report: { ...good, channel: 'Mobile app' } });
  });

  it.each(['image', 'imageHash', 'pdq', 'message', 'name', 'phone', 'latitude', 'school'])('rejects any %s field', (field) => {
    expect(readIngest({ ...good, [field]: 'x' })).toEqual({ ok: false, error: 'unexpected_field', field });
  });

  it('rejects values outside the fixed lists', () => {
    expect(readIngest({ ...good, category: 'Something typed by hand' })).toMatchObject({ ok: false, field: 'category' });
    expect(readIngest({ ...good, platform: 'WhatsApp group "Class 10B"' })).toMatchObject({ ok: false, field: 'platform' });
    expect(readIngest({ ...good, province: 'Kandy' })).toMatchObject({ ok: false, field: 'province' });
    expect(readIngest({ ...good, channel: 'Email' })).toMatchObject({ ok: false, field: 'channel' });
  });

  it('rejects anything that is not a plain object', () => {
    expect(readIngest(null)).toMatchObject({ ok: false });
    expect(readIngest([good])).toMatchObject({ ok: false });
    expect(readIngest('category=x')).toMatchObject({ ok: false });
  });
});
