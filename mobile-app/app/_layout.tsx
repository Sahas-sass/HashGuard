// Root layout: loads fonts and the saved lock state, guards the app behind
// the PIN lock, and re-locks after the app has been in the background.
import { useFonts } from 'expo-font';
import { router, Stack, useRootNavigationState, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useQuickExit } from '@/hooks/useQuickExit';
import { useScreenPrivacy } from '@/hooks/useScreenPrivacy';
import { shouldLock, takeLeaveAllowance } from '@/services/lockGuard';
import '@/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useDataStore } from '@/store/useDataStore';
import { useProfileStore } from '@/store/useProfileStore';
import { colors } from '@/theme';
import { appFonts } from '@/theme/fonts';

SplashScreen.preventAutoHideAsync();

/** Screens reachable while locked. Everything else needs an unlocked app. */
const PUBLIC_ROOTS = new Set(['', 'index', 'lock', 'neutral', '(onboarding)']);

/** Lock again if the app was away for longer than this. */

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const status = useAuthStore((s) => s.status);
  const init = useAuthStore((s) => s.init);
  const lock = useAuthStore((s) => s.lock);
  const segments = useSegments();
  const navReady = Boolean(useRootNavigationState()?.key);
  const leftAt = useRef<number | null>(null);
  const dataLoaded = useDataStore((s) => s.loaded);
  const loadData = useDataStore((s) => s.load);
  useQuickExit();
  useScreenPrivacy();

  useEffect(() => {
    init();
  }, [init]);

  // Read the on-device data only after the PIN check has passed.
  useEffect(() => {
    if (status === 'unlocked' && !dataLoaded) {
      loadData();
      useProfileStore.getState().load();
    }
  }, [status, dataLoaded, loadData]);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  // Re-lock after being in the background longer than the auto-lock
  // setting. Leaving on purpose (photo picker, share sheet, SMS…) is allowed
  // for up to 10 minutes; see services/lockGuard.ts.
  const leaveAllowed = useRef(false);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'background') {
        leftAt.current = Date.now();
        leaveAllowed.current = takeLeaveAllowance();
      }
      if (next === 'active' && leftAt.current !== null) {
        const away = Date.now() - leftAt.current;
        leftAt.current = null;
        const { lockAfterMs } = useAuthStore.getState().prefs;
        if (shouldLock(away, lockAfterMs, leaveAllowed.current)) lock();
      }
    });
    return () => sub.remove();
  }, [lock]);

  // Gate: a locked app can only show the public screens.
  const root = segments[0] ?? '';
  useEffect(() => {
    if (!navReady || PUBLIC_ROOTS.has(root)) return;
    // Defer one tick so the navigator has registered its routes.
    const target = status === 'locked' ? '/lock' : status === 'setup' ? '/welcome' : null;
    if (!target) return;
    const timer = setTimeout(() => router.replace(target), 0);
    return () => clearTimeout(timer);
  }, [navReady, status, root]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}
