/// <reference types="jest" />
import { allowLeaving, PAUSED_MAX_AWAY_MS, shouldLock, takeLeaveAllowance } from '../lockGuard';

describe('auto-lock rules', () => {
  it('"Immediately" locks after any trip to the background', () => {
    expect(shouldLock(1, 0, false)).toBe(true);
  });

  it('timed settings lock only after the delay', () => {
    expect(shouldLock(59_000, 60_000, false)).toBe(false);
    expect(shouldLock(61_000, 60_000, false)).toBe(true);
  });

  it('leaving on purpose is allowed for up to 10 minutes', () => {
    expect(shouldLock(2 * 60_000, 0, true)).toBe(false);
    expect(shouldLock(PAUSED_MAX_AWAY_MS + 1, 0, true)).toBe(true);
  });

  it('the allowance covers one trip and must start soon', () => {
    allowLeaving();
    expect(takeLeaveAllowance()).toBe(true);
    expect(takeLeaveAllowance()).toBe(false); // used up
    allowLeaving();
    expect(takeLeaveAllowance(Date.now() + 31_000)).toBe(false); // too late
  });
});
