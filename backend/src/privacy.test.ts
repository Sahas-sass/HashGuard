import { describe, expect, it } from 'vitest';

import { K, percentChange, periodFrom, share, suppress, suppressRows, suppressSet } from './privacy.ts';

describe('suppress', () => {
  it('hides counts below the threshold', () => {
    expect(K).toBe(5);
    expect(suppress(0)).toBeNull();
    expect(suppress(4)).toBeNull();
    expect(suppress(5)).toBe(5);
    expect(suppress(120)).toBe(120);
  });
});

describe('suppressSet', () => {
  it('leaves a set alone when nothing is small', () => {
    expect(suppressSet([10, 7, 5])).toEqual([10, 7, 5]);
  });

  it('hides a second value when only one would be hidden', () => {
    // 3 alone could be found as total (20) minus 10 and 7.
    expect(suppressSet([10, 7, 3])).toEqual([10, null, null]);
  });

  it('hides the smallest visible value as the second one', () => {
    expect(suppressSet([5, 40, 2, 9])).toEqual([null, 40, null, 9]);
  });

  it('needs no second value when two are already hidden', () => {
    expect(suppressSet([12, 1, 2])).toEqual([12, null, null]);
  });

  it('hides everything when all values are small', () => {
    expect(suppressSet([1, 4])).toEqual([null, null]);
  });
});

describe('suppressRows', () => {
  it('keeps labels and hides values', () => {
    expect(suppressRows([{ label: 'A', value: 30 }, { label: 'B', value: 2 }, { label: 'C', value: 8 }])).toEqual([
      { label: 'A', value: 30 },
      { label: 'B', value: null },
      { label: 'C', value: null },
    ]);
  });
});

describe('percentChange and share', () => {
  it('returns null when a side is hidden or zero', () => {
    expect(percentChange(null, 10)).toBeNull();
    expect(percentChange(10, null)).toBeNull();
    expect(percentChange(10, 0)).toBeNull();
    expect(percentChange(12, 10)).toBe(20);
    expect(percentChange(5, 10)).toBe(-50);
  });

  it('rounds shares and hides hidden parts', () => {
    expect(share(1, 3)).toBe(33);
    expect(share(null, 3)).toBeNull();
    expect(share(3, 0)).toBeNull();
  });
});

describe('periodFrom', () => {
  const now = new Date('2026-12-11T00:00:00Z');

  it('uses an allowed number of days', () => {
    const p = periodFrom('7', 30, now);
    expect(p.days).toBe(7);
    expect(p.from.toISOString()).toBe('2026-12-04T00:00:00.000Z');
    expect(p.prevFrom.toISOString()).toBe('2026-11-27T00:00:00.000Z');
  });

  it('falls back to the organization default for anything else', () => {
    expect(periodFrom('13', 30, now).days).toBe(30);
    expect(periodFrom(undefined, 90, now).days).toBe(90);
    expect(periodFrom('DROP TABLE', 30, now).days).toBe(30);
  });
});
