// Shapes shared by the analytics pages, and chart helpers for them.
import { bucketLabel, pickTicks } from './format';

export type Granularity = 'day' | 'week' | 'month';
/** A count from the API; null means hidden because it is below 5. */
export type Count = number | null;

export type Trend = { granularity: Granularity; buckets: string[]; series: { name: string; values: Count[] }[] };

/** Chart labels and ticks from API buckets. */
export function chartAxis(trend: Trend) {
  const labels = trend.buckets.map((b) => bucketLabel(b, trend.granularity));
  return { labels, ticks: pickTicks(labels) };
}

/** Suggested prevention focus for each concern, used to start a campaign. */
export const campaignFor: Record<string, string> = {
  'Image-based abuse': 'Reporting options',
  'AI-manipulated content': 'Reporting options',
  'Online threats & blackmail': 'Reporting options',
  'Unauthorized sharing': 'Healthy relationships online',
  'Suspicious interactions': 'Digital privacy',
  'Other concerns': 'Digital privacy',
};
