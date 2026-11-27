// Lets the app leave on purpose without locking straight away: the photo
// picker, camera, share sheet, SMS, WhatsApp and the phone dialer all send
// HashGuard to the background. Call `allowLeaving()` just before opening one.
// The allowance covers only the next trip to the background, must start
// within 30 seconds, and the app still locks if it is away for 10 minutes.
const START_WITHIN_MS = 30_000;
export const PAUSED_MAX_AWAY_MS = 10 * 60_000;

let allowUntil = 0;

export function allowLeaving(): void {
  allowUntil = Date.now() + START_WITHIN_MS;
}

/** Called when the app goes to the background: was this leave expected? */
export function takeLeaveAllowance(now = Date.now()): boolean {
  const allowed = now < allowUntil;
  allowUntil = 0;
  return allowed;
}

/** Whether the app should lock after being away for `awayMs`. */
export function shouldLock(awayMs: number, lockAfterMs: number, leaveAllowed: boolean): boolean {
  const limit = leaveAllowed ? Math.max(lockAfterMs, PAUSED_MAX_AWAY_MS) : lockAfterMs;
  return lockAfterMs === 0 && !leaveAllowed ? true : awayMs > limit;
}
