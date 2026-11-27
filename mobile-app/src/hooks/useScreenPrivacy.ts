// Hook: keeps HashGuard out of screenshots, screen recordings and the
// recent-apps preview while the "Block screenshots" setting is on.
//   Android: FLAG_SECURE (blocks screenshots/recording, blanks recent apps).
//   iOS: hides content in captures and blurs the app-switcher snapshot.
import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useAuthStore } from '@/store/useAuthStore';

const KEY = 'hashguard-privacy';

export function useScreenPrivacy() {
  const block = useAuthStore((s) => s.prefs.blockScreenshots);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const run = async () => {
      if (block) {
        await ScreenCapture.preventScreenCaptureAsync(KEY);
        if (Platform.OS === 'ios') await ScreenCapture.enableAppSwitcherProtectionAsync(0.9);
      } else {
        await ScreenCapture.allowScreenCaptureAsync(KEY);
        if (Platform.OS === 'ios') await ScreenCapture.disableAppSwitcherProtectionAsync();
      }
    };
    run().catch((e) => console.warn('Screen privacy could not be changed', e));
  }, [block]);
}
