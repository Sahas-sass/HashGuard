// Service: auth. PIN storage, checking and attempt limits, plus biometric
// unlock. Everything stays on the device.
//
// The PIN is never stored. We keep a random salt and SHA-256(salt + PIN)
// in secure storage. A 4-digit PIN has only 10,000 combinations, so the real
// protection is that secure storage is device-bound, plus the attempt limit
// below; the hash just means the PIN itself is never written anywhere.
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

import { getJSON, removeItem, setJSON } from './secureStorage';

/** Allowed PIN lengths. 4 is the default; 6 is offered as a stronger option. */
export const PIN_LENGTHS = [4, 6] as const;
export type PinLength = (typeof PIN_LENGTHS)[number];
export const DEFAULT_PIN_LENGTH: PinLength = 4;
const PIN_KEY = 'hg.pin.v1';
const ATTEMPTS_KEY = 'hg.pin.attempts.v1';
/** Emergency (duress) PIN: unlocking with it opens Notes or wipes the data. */
const DURESS_KEY = 'hg.pin.duress.v1';
const PREFS_KEY = 'hg.auth.prefs.v1';

/** Wrong PINs allowed before a temporary lockout. */
export const MAX_ATTEMPTS = 5;
const BASE_LOCKOUT_MS = 30_000;

type StoredPin = { salt: string; hash: string; length?: PinLength };

/** What the emergency PIN does: open the Notes screen, or wipe all data. */
export type DuressAction = 'decoy' | 'wipe';
type StoredDuress = StoredPin & { action: DuressAction };
type Attempts = { failed: number; lockoutUntil: number; rounds: number };

export type AuthPrefs = {
  /** Finished onboarding (with or without a PIN). */
  onboarded: boolean;
  /** Ask for the PIN when the app opens or returns from the background. */
  appLock: boolean;
  /** Offer fingerprint / face unlock on the lock screen. */
  biometrics: boolean;
  /** Shake the phone to jump to the neutral screen and lock. */
  quickExit: boolean;
  /** Hide the app from screenshots, recordings and the recent-apps view. */
  blockScreenshots: boolean;
  /** How long the app may be in the background before it locks (0 = immediately). */
  lockAfterMs: number;
};

/** Choices offered for auto-lock. */
export const LOCK_AFTER_OPTIONS = [0, 60_000, 300_000] as const;

export const defaultPrefs: AuthPrefs = { onboarded: false, appLock: true, biometrics: false, quickExit: true, blockScreenshots: true, lockAfterMs: 0 };

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPin(pin: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

/** Constant-time string compare, so timing does not reveal how much matched. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function isValidPin(pin: string): boolean {
  return /^\d+$/.test(pin) && (PIN_LENGTHS as readonly number[]).includes(pin.length);
}

/* ---------- PIN ---------- */

export async function hasPin(): Promise<boolean> {
  return (await getJSON<StoredPin>(PIN_KEY)) !== null;
}

/** Length of the saved PIN, so the keypad shows the right number of dots. */
export async function getPinLength(): Promise<PinLength> {
  return (await getJSON<StoredPin>(PIN_KEY))?.length ?? DEFAULT_PIN_LENGTH;
}

export async function savePin(pin: string): Promise<void> {
  if (!isValidPin(pin)) throw new Error('PIN must be 4 or 6 digits');
  const duress = await getJSON<StoredDuress>(DURESS_KEY);
  if (duress) {
    if (safeEqual(await hashPin(pin, duress.salt), duress.hash)) throw new Error('same-as-emergency');
    // The keypad shows the main PIN's length, so an emergency PIN of another
    // length could never be typed. Turn it off rather than leave it broken.
    if ((duress.length ?? DEFAULT_PIN_LENGTH) !== pin.length) await removeItem(DURESS_KEY);
  }
  const salt = toHex(Crypto.getRandomBytes(16));
  await setJSON(PIN_KEY, { salt, hash: await hashPin(pin, salt), length: pin.length as PinLength } satisfies StoredPin);
  await resetAttempts();
}

export async function removePin(): Promise<void> {
  await removeItem(PIN_KEY);
  await removeItem(DURESS_KEY);
  await resetAttempts();
}

export type VerifyResult =
  | { ok: true; duress?: DuressAction }
  | { ok: false; reason: 'wrong'; attemptsLeft: number }
  | { ok: false; reason: 'locked'; retryInMs: number };

/**
 * Checks a PIN, counting failures and applying the lockout.
 * The emergency PIN also counts as a success, reported as `duress`, unless
 * `mainOnly` is set (used when confirming the current PIN in Settings).
 * Both hashes are always computed so timing does not reveal which matched.
 */
export async function verifyPin(pin: string, options: { mainOnly?: boolean } = {}): Promise<VerifyResult> {
  const attempts = await getAttempts();
  const now = Date.now();
  if (attempts.lockoutUntil > now) return { ok: false, reason: 'locked', retryInMs: attempts.lockoutUntil - now };

  const stored = await getJSON<StoredPin>(PIN_KEY);
  const duress = options.mainOnly ? null : await getJSON<StoredDuress>(DURESS_KEY);
  const valid = isValidPin(pin);
  const mainOk = Boolean(stored && valid && safeEqual(await hashPin(pin, stored.salt), stored.hash));
  const duressOk = Boolean(duress && valid && safeEqual(await hashPin(pin, duress.salt), duress.hash));
  if (mainOk) {
    await resetAttempts();
    return { ok: true };
  }
  if (duressOk && duress) {
    await resetAttempts();
    return { ok: true, duress: duress.action };
  }

  const failed = attempts.failed + 1;
  if (failed >= MAX_ATTEMPTS) {
    // Each further round of mistakes doubles the wait: 30s, 1m, 2m, …
    const wait = BASE_LOCKOUT_MS * 2 ** attempts.rounds;
    await setJSON(ATTEMPTS_KEY, { failed: 0, lockoutUntil: now + wait, rounds: attempts.rounds + 1 } satisfies Attempts);
    return { ok: false, reason: 'locked', retryInMs: wait };
  }
  await setJSON(ATTEMPTS_KEY, { ...attempts, failed, lockoutUntil: 0 } satisfies Attempts);
  return { ok: false, reason: 'wrong', attemptsLeft: MAX_ATTEMPTS - failed };
}

export async function getAttempts(): Promise<Attempts> {
  return (await getJSON<Attempts>(ATTEMPTS_KEY)) ?? { failed: 0, lockoutUntil: 0, rounds: 0 };
}

async function resetAttempts(): Promise<void> {
  await setJSON(ATTEMPTS_KEY, { failed: 0, lockoutUntil: 0, rounds: 0 } satisfies Attempts);
}

/* ---------- Emergency PIN ---------- */

/** The emergency PIN's action, or null when none is set. */
export async function getDuress(): Promise<DuressAction | null> {
  return (await getJSON<StoredDuress>(DURESS_KEY))?.action ?? null;
}

/**
 * Saves the emergency PIN. It must have the same length as the main PIN
 * (the keypad shows that length) and must not be the main PIN.
 */
export async function saveDuressPin(pin: string, action: DuressAction): Promise<void> {
  const main = await getJSON<StoredPin>(PIN_KEY);
  if (!main) throw new Error('no-main-pin');
  if (!isValidPin(pin) || pin.length !== (main.length ?? DEFAULT_PIN_LENGTH)) throw new Error('wrong-length');
  if (safeEqual(await hashPin(pin, main.salt), main.hash)) throw new Error('same-as-main');
  const salt = toHex(Crypto.getRandomBytes(16));
  await setJSON(DURESS_KEY, { salt, hash: await hashPin(pin, salt), length: pin.length as PinLength, action } satisfies StoredDuress);
}

export async function removeDuressPin(): Promise<void> {
  await removeItem(DURESS_KEY);
}

/* ---------- Preferences ---------- */

export async function getPrefs(): Promise<AuthPrefs> {
  return { ...defaultPrefs, ...((await getJSON<Partial<AuthPrefs>>(PREFS_KEY)) ?? {}) };
}

export async function savePrefs(prefs: AuthPrefs): Promise<void> {
  await setJSON(PREFS_KEY, prefs);
}

/* ---------- Biometrics ---------- */

/** True when the device has fingerprint/face hardware with something enrolled. */
export async function biometricsAvailable(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

export async function authenticateWithBiometrics(): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock HashGuard',
    cancelLabel: 'Use PIN',
    disableDeviceFallback: true,
  });
  return result.success;
}
