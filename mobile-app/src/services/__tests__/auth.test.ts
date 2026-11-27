/// <reference types="jest" />
// Tests for PIN storage, checking and the attempt lockout.
// Secure storage and crypto are replaced with in-memory fakes.

const mockStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'whenUnlockedThisDeviceOnly',
  getItemAsync: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockStore.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockStore.delete(k)),
}));

let mockCounter = 0;
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: jest.fn(async (_alg: string, data: string) =>
    require('crypto').createHash('sha256').update(data).digest('hex'),
  ),
  getRandomBytes: jest.fn((n: number) => Uint8Array.from({ length: n }, () => (mockCounter++ * 37) % 256)),
}));

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(async () => false),
  isEnrolledAsync: jest.fn(async () => false),
  authenticateAsync: jest.fn(async () => ({ success: false })),
}));

import * as auth from '../auth';

beforeEach(() => {
  mockStore.clear();
  jest.useRealTimers();
});

describe('PIN storage', () => {
  it('never stores the PIN itself', async () => {
    await auth.savePin('2580');
    const raw = [...mockStore.values()].join(' ');
    expect(raw).not.toContain('2580');
    expect(await auth.hasPin()).toBe(true);
  });

  it('rejects PINs that are not 4 or 6 digits', async () => {
    await expect(auth.savePin('123')).rejects.toThrow();
    await expect(auth.savePin('12a4')).rejects.toThrow();
    await expect(auth.savePin('12345')).rejects.toThrow();
    await expect(auth.savePin('1234567')).rejects.toThrow();
  });

  it('supports a 6-digit PIN and remembers its length', async () => {
    expect(await auth.getPinLength()).toBe(4);
    await auth.savePin('258036');
    expect(await auth.getPinLength()).toBe(6);
    expect(await auth.verifyPin('258036')).toEqual({ ok: true });
    expect((await auth.verifyPin('2580')).ok).toBe(false);
  });

  it('uses a fresh salt each time, so the same PIN hashes differently', async () => {
    await auth.savePin('1111');
    const first = mockStore.get('hg.pin.v1');
    await auth.savePin('1111');
    expect(mockStore.get('hg.pin.v1')).not.toEqual(first);
  });
});

describe('verifyPin', () => {
  it('accepts the right PIN and rejects a wrong one', async () => {
    await auth.savePin('2580');
    expect(await auth.verifyPin('2580')).toEqual({ ok: true });
    expect(await auth.verifyPin('0000')).toEqual({ ok: false, reason: 'wrong', attemptsLeft: auth.MAX_ATTEMPTS - 1 });
  });

  it('locks out after too many wrong PINs, even for the right PIN', async () => {
    await auth.savePin('2580');
    for (let i = 0; i < auth.MAX_ATTEMPTS - 1; i++) await auth.verifyPin('0000');
    const last = await auth.verifyPin('0000');
    expect(last).toMatchObject({ ok: false, reason: 'locked' });
    expect(await auth.verifyPin('2580')).toMatchObject({ ok: false, reason: 'locked' });
  });

  it('doubles the lockout for each further round of mistakes', async () => {
    await auth.savePin('2580');
    const fail = async () => {
      let r: auth.VerifyResult = { ok: true };
      for (let i = 0; i < auth.MAX_ATTEMPTS; i++) r = await auth.verifyPin('0000');
      return r;
    };
    const first = await fail();
    // Skip past the first lockout.
    const attempts = await auth.getAttempts();
    mockStore.set('hg.pin.attempts.v1', JSON.stringify({ ...attempts, lockoutUntil: 0 }));
    const second = await fail();
    if (first.ok || second.ok || first.reason !== 'locked' || second.reason !== 'locked') throw new Error('expected lockouts');
    expect(second.retryInMs).toBeGreaterThanOrEqual(first.retryInMs * 2 - 50);
  });

  it('resets the attempt count after a correct PIN', async () => {
    await auth.savePin('2580');
    await auth.verifyPin('0000');
    await auth.verifyPin('0000');
    await auth.verifyPin('2580');
    expect((await auth.getAttempts()).failed).toBe(0);
  });
});

describe('preferences', () => {
  it('defaults to not onboarded with app lock on and biometrics off', async () => {
    expect(await auth.getPrefs()).toEqual({ onboarded: false, appLock: true, biometrics: false, quickExit: true, blockScreenshots: true, lockAfterMs: 0 });
  });

  it('round-trips saved preferences', async () => {
    await auth.savePrefs({ onboarded: true, appLock: false, biometrics: true, quickExit: false, blockScreenshots: false, lockAfterMs: 60000 });
    expect(await auth.getPrefs()).toEqual({ onboarded: true, appLock: false, biometrics: true, quickExit: false, blockScreenshots: false, lockAfterMs: 60000 });
  });
});

describe('emergency PIN', () => {
  it('unlocks as an emergency, with its action, and resets failed attempts', async () => {
    await auth.savePin('2580');
    await auth.saveDuressPin('1111', 'decoy');
    await auth.verifyPin('9999');
    expect(await auth.verifyPin('1111')).toEqual({ ok: true, duress: 'decoy' });
    expect((await auth.getAttempts()).failed).toBe(0);
    expect(await auth.verifyPin('2580')).toEqual({ ok: true });
  });

  it('is ignored when only the main PIN may be used', async () => {
    await auth.savePin('2580');
    await auth.saveDuressPin('1111', 'wipe');
    expect((await auth.verifyPin('1111', { mainOnly: true })).ok).toBe(false);
  });

  it('must differ from the main PIN and have the same length', async () => {
    await auth.savePin('2580');
    await expect(auth.saveDuressPin('2580', 'decoy')).rejects.toThrow('same-as-main');
    await expect(auth.saveDuressPin('123456', 'decoy')).rejects.toThrow('wrong-length');
    await auth.saveDuressPin('1111', 'decoy');
    await expect(auth.savePin('1111')).rejects.toThrow('same-as-emergency');
  });

  it('is never stored as plain digits', async () => {
    await auth.savePin('2580');
    await auth.saveDuressPin('1357', 'wipe');
    expect([...mockStore.values()].join(' ')).not.toContain('1357');
    expect(await auth.getDuress()).toBe('wipe');
  });

  it('is turned off when the main PIN changes length, and with the main PIN', async () => {
    await auth.savePin('2580');
    await auth.saveDuressPin('1111', 'decoy');
    await auth.savePin('258036');
    expect(await auth.getDuress()).toBeNull();
    await auth.saveDuressPin('111111', 'decoy');
    await auth.removePin();
    expect(await auth.getDuress()).toBeNull();
  });
});
