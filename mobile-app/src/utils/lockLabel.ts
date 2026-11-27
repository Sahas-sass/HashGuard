// Label for an auto-lock delay, e.g. "Immediately" or "After 1 minute".
export function lockAfterLabel(t: (key: string) => string, ms: number): string {
  if (ms === 0) return t('autoLock.immediately');
  if (ms === 60_000) return t('autoLock.oneMinute');
  return t('autoLock.fiveMinutes');
}
