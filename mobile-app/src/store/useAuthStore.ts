// Zustand store: lock state for the whole app.
//   loading  -> reading secure storage on launch
//   setup    -> first run, onboarding not finished
//   locked   -> PIN set and app lock on; PIN or biometrics needed
//   unlocked -> free to use the app
import { create } from 'zustand';

import * as auth from '@/services/auth';
import { useDataStore } from './useDataStore';
import { useProfileStore } from './useProfileStore';

export type AuthStatus = 'loading' | 'setup' | 'locked' | 'unlocked';

type AuthState = {
  status: AuthStatus;
  hasPin: boolean;
  /** Digits in the saved PIN (4 or 6). */
  pinLength: auth.PinLength;
  prefs: auth.AuthPrefs;
  biometricsAvailable: boolean;
  /** What the emergency PIN does, or null if none is set. */
  duress: auth.DuressAction | null;
  /**
   * True after unlocking with an emergency PIN set to wipe. The app then
   * behaves like a fresh, empty install and hides the emergency PIN setting.
   */
  duressSession: boolean;

  init: () => Promise<void>;
  /** Saves a new PIN, finishes onboarding and unlocks. */
  createPin: (pin: string) => Promise<void>;
  /** Finishes onboarding without a PIN (app lock off). */
  skipPin: () => Promise<void>;
  /**
   * Checks a PIN on the lock screen. The emergency PIN is handled here:
   * 'decoy' keeps the app locked (the screen shows Notes); 'wipe' quietly
   * deletes all data and unlocks into an empty app.
   */
  verify: (pin: string) => Promise<auth.VerifyResult>;
  /** Checks only the main PIN (confirming it in Settings). Never triggers the emergency PIN. */
  verifyMain: (pin: string) => Promise<auth.VerifyResult>;
  setDuress: (pin: string, action: auth.DuressAction) => Promise<void>;
  removeDuress: () => Promise<void>;
  setLockAfter: (ms: number) => Promise<void>;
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
    duress: null,
    duressSession: false,

    init: async () => {
      const [prefs, hasPin, pinLength, bio, duress] = await Promise.all([
        auth.getPrefs(),
        auth.hasPin(),
        auth.getPinLength(),
        auth.biometricsAvailable(),
        auth.getDuress(),
      ]);
      const status: AuthStatus = !prefs.onboarded ? 'setup' : hasPin && prefs.appLock ? 'locked' : 'unlocked';
      set({ prefs, hasPin, pinLength, biometricsAvailable: bio, duress, status });
    },

    createPin: async (pin) => {
      await auth.savePin(pin);
      set({ hasPin: true, pinLength: pin.length as auth.PinLength, duress: await auth.getDuress(), status: 'unlocked' });
      await savePrefs({ onboarded: true, appLock: true });
    },

    skipPin: async () => {
      set({ status: 'unlocked' });
      await savePrefs({ onboarded: true, appLock: false });
    },

    verify: async (pin) => {
      const result = await auth.verifyPin(pin);
      if (!result.ok) return result;
      if (result.duress === 'decoy') return result; // stays locked; the lock screen opens Notes
      if (result.duress === 'wipe') {
        await useDataStore.getState().wipe();
        await useProfileStore.getState().clear();
        useDataStore.setState({ loaded: true });
        set({ status: 'unlocked', duressSession: true });
        return result;
      }
      set({ status: 'unlocked', duressSession: false });
      return result;
    },

    verifyMain: (pin) => auth.verifyPin(pin, { mainOnly: true }),

    setDuress: async (pin, action) => {
      await auth.saveDuressPin(pin, action);
      set({ duress: action });
    },

    removeDuress: async () => {
      await auth.removeDuressPin();
      set({ duress: null });
    },

    setLockAfter: (ms) => savePrefs({ lockAfterMs: ms }),

    unlockWithBiometrics: async () => {
      const { prefs, biometricsAvailable } = get();
      if (!prefs.biometrics || !biometricsAvailable) return false;
      const ok = await auth.authenticateWithBiometrics();
      if (ok) set({ status: 'unlocked', duressSession: false });
      return ok;
    },

    lock: () => {
      const { hasPin, prefs, status } = get();
      if (status === 'unlocked' && hasPin && prefs.appLock) set({ status: 'locked', duressSession: false });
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
      set({ hasPin: false, pinLength: auth.DEFAULT_PIN_LENGTH, prefs, duress: null, duressSession: false, status: 'setup' });
    },
  };
});
