// Hook: Quick Exit. While enabled, shaking the phone opens the harmless
// neutral screen and locks the app, so the PIN is needed to come back.
import { Accelerometer } from 'expo-sensors';
import { router, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { createShakeDetector } from '@/services/quickExit';
import { useAuthStore } from '@/store/useAuthStore';

/** Jumps to the neutral screen and locks. Safe to call from anywhere. */
export function quickExit() {
  useAuthStore.getState().lock();
  router.replace('/neutral');
}

export function useQuickExit() {
  const enabled = useAuthStore((s) => s.prefs.quickExit && s.status !== 'setup' && s.status !== 'loading');
  const pathname = usePathname();
  const onNeutral = useRef(false);
  onNeutral.current = pathname === '/neutral';

  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    let sub: { remove: () => void } | undefined;
    let cancelled = false;
    const detect = createShakeDetector(() => {
      if (!onNeutral.current) quickExit();
    });
    Accelerometer.isAvailableAsync().then((ok) => {
      if (!ok || cancelled) return;
      Accelerometer.setUpdateInterval(60);
      sub = Accelerometer.addListener((a) => detect({ ...a, t: Date.now() }));
    });
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, [enabled]);
}
