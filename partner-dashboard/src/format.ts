// Date formatting for the portal. Partners are in Sri Lanka, so times are
// shown in Asia/Colombo whatever the computer's own time zone is.
const TZ = 'Asia/Colombo';

const date = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' });
const dateTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export const formatDate = (iso: string | null | undefined) => (iso ? date.format(new Date(iso)) : '—');
export const formatDateTime = (iso: string | null | undefined) => (iso ? dateTime.format(new Date(iso)) : '—');

/** "Now", "5 min ago", "3h ago", "Yesterday", "4 days ago", then a date. */
export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return '—';
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 2) return 'Now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

const dayMonth = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: 'short' });
const monthYear = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, month: 'short', year: 'numeric' });

/** "11 Nov – 11 Dec 2026". */
export function formatRange(from: string, to: string): string {
  return `${dayMonth.format(new Date(from))} – ${formatDate(to).replace(/^(\d+) (\w{3})\w* /, '$1 $2 ')}`;
}

/** Label for a chart bucket: "04 Dec", "Wk of 30 Nov" or "Nov 2026". */
export function bucketLabel(iso: string, granularity: 'day' | 'week' | 'month'): string {
  const d = new Date(iso);
  if (granularity === 'month') return monthYear.format(d);
  if (granularity === 'week') return `Wk of ${dayMonth.format(d)}`;
  return dayMonth.format(d);
}

/** Five evenly spaced tick labels from a list. */
export function pickTicks(labels: string[], count = 5): string[] {
  if (labels.length <= count) return labels;
  return Array.from({ length: count }, (_, i) => labels[Math.round((i * (labels.length - 1)) / (count - 1))]!);
}

/** "+12%", "−8%", or "" when there is nothing to compare. */
export function formatChange(change: number | null | undefined): string {
  if (change === null || change === undefined) return '';
  return change > 0 ? `+${change}%` : change < 0 ? `−${Math.abs(change)}%` : '0%';
}

/** "13 Nov", for tight table columns. */
export const formatDay = (iso: string | null | undefined) => (iso ? dayMonth.format(new Date(iso)) : '—');
