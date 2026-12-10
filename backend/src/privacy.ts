// Small-count suppression (k-anonymity) for every number the analytics API
// returns. Counts below K are replaced with null before they leave the
// server, so a partner can never single out a person from a small group.

/** Smallest count that may be shown. */
export const K = 5;

/** The count, or null when it is too small to show. */
export function suppress(n: number): number | null {
  return n < K ? null : n;
}

/**
 * Suppresses a set of counts that is shown next to its total (for example
 * categories of one province). If only one value is hidden, it could be
 * worked out as total minus the others, so the next smallest value is
 * hidden too ("secondary suppression").
 */
export function suppressSet(values: number[]): (number | null)[] {
  const out: (number | null)[] = values.map(suppress);
  const hidden = out.filter((v) => v === null).length;
  if (hidden === 1) {
    let smallest = -1;
    out.forEach((v, i) => {
      if (v !== null && (smallest === -1 || values[i]! < values[smallest]!)) smallest = i;
    });
    if (smallest !== -1) out[smallest] = null;
  }
  return out;
}

/** Same as suppressSet for rows with a `value` field. */
export function suppressRows<T extends { value: number }>(rows: T[]): (Omit<T, 'value'> & { value: number | null })[] {
  const values = suppressSet(rows.map((r) => r.value));
  return rows.map((r, i) => ({ ...r, value: values[i]! }));
}

/** Percent change, or null when either side is hidden or there is nothing to compare with. */
export function percentChange(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null || previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/** Share of a total in whole percent; null when the part is hidden. */
export function share(part: number | null, total: number): number | null {
  if (part === null || total === 0) return null;
  return Math.round((part / total) * 100);
}

export const PERIODS = [7, 30, 90, 365] as const;
export type Period = { days: number; from: Date; to: Date; prevFrom: Date };

/** The reporting window from `?days=`, falling back to the organization default. */
export function periodFrom(value: unknown, fallback: number, now = new Date()): Period {
  const n = Number(value);
  const days = (PERIODS as readonly number[]).includes(n) ? n : fallback;
  const to = now;
  const from = new Date(to.getTime() - days * 86_400_000);
  const prevFrom = new Date(from.getTime() - days * 86_400_000);
  return { days, from, to, prevFrom };
}
