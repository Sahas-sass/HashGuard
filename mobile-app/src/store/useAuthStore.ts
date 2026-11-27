// Zustand store: lock state for the whole app.
//   loading  -> reading secure storage on launch
//   setup    -> first run, onboarding not finished
//   locked   -> PIN set and app lock on; PIN or biometrics needed
//   unlocked -> free to use the app
import { create } from 'zustand';

import * as auth from '@/services/auth';

export type AuthStatus = 'loading' | 'setup' | 'locked' | 'unlocked';

type AuthState = {
  status: AuthStatus;
  hasPin: boolean;
  /** Digits in the saved PIN (4 or 6). */
  pinLength: auth.PinLength;
  prefs: auth.AuthPrefs;
  biometricsAvailable: boolean;

  init: () => Promise<void>;
  /** Saves a new PIN, finishes onboarding and unlocks. */
  createPin: (pin: string) => Promise<void>;
  /** Finishes onboarding without a PIN (app lock off). */
  skipPin: () => Promise<void>;
  verify: (pin: string) => Promise<auth.VerifyResult>;
  unlockWithBiometrics: () => Promise<boolean>;
  /** Locks again if a PIN is set and app lock is on. */
  lock: () => void;
  setAppLock: (on: boolean) => Promise<void>;
  setBiometrics: (on: boolean) => Promise<void>;
  setQuickExit: (on: boolean) => Promise<void>;
  setBlockScreenshots: (on: boolean) => Promise<void>;
  /** Removes the PIN and preferences; the app returns to first-run setup. */
  resetAll: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => {
  const savePrefs = async (patch: Partial<auth.AuthPrefs>) => {
    const prefs = { ...get().prefs, ...patch };
    set({ prefs });
    await auth.savePrefs(prefs);
  };

  return {
    status: 'loading',
    hasPin: false,
    pinLength: auth.DEFAULT_PIN_LENGTH,
    prefs: auth.defaultPrefs,
    biometricsAvailable: false,

    init: async () => {
      const [prefs, hasPin, pinLength, bio] = await Promise.all([
        auth.getPrefs(),
        auth.hasPin(),
        auth.getPinLength(),
        auth.biometricsAvailable(),
      ]);
      const status: AuthStatus = !prefs.onboarded ? 'setup' : hasPin && prefs.appLock ? 'locked' : 'unlocked';
      set({ prefs, hasPin, pinLength, biometricsAvailable: bio, status });
    },

    createPin: async (pin) => {
      await auth.savePin(pin);
      set({ hasPin: true, pinLength: pin.length as auth.PinLength, status: 'unlocked' });
      await savePrefs({ onboarded: true, appLock: true });
    },

    skipPin: async () => {
      set({ status: 'unlocked' });
      await savePrefs({ onboarded: true, appLock: false });
    },

    verify: async (pin) => {
      const result = await auth.verifyPin(pin);
      if (result.ok) set({ status: 'unlocked' });
      return result;
    },

    unlockWithBiometrics: async () => {
      const { prefs, biometricsAvailable } = get();
      if (!prefs.biometrics || !biometricsAvailable) return false;
      const ok = await auth.authenticateWithBiometrics();
      if (ok) set({ status: 'unlocked' });
      return ok;
    },

    lock: () => {
      const { hasPin, prefs, status } = get();
      if (status === 'unlocked' && hasPin && prefs.appLock) set({ status: 'locked' });
    },

    setAppLock: (on) => savePrefs({ appLock: on }),

    setQuickExit: (on) => savePrefs({ quickExit: on }),

    setBlockScreenshots: (on) => savePrefs({ blockScreenshots: on }),

    setBiometrics: async (on) => {
      if (on && !(await auth.biometricsAvailable())) return;
      await savePrefs({ biometrics: on });
    },

    resetAll: async () => {
      await auth.removePin();
      const prefs = auth.defaultPrefs;
      await auth.savePrefs(prefs);
      set({ hasPin: false, pinLength: auth.DEFAULT_PIN_LENGTH, prefs, status: 'setup' });
    },
  };
});
