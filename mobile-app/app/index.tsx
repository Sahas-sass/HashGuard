// Splash screen (Figma: "SplashScreen"). Shows the brand mark, then moves on
// to the PIN lock screen.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Stop } from 'react-native-svg';

import { Screen } from '@/components/layout/Screen';
import { resumeRoute } from '@/i18n/language';
import { useAuthStore } from '@/store/useAuthStore';
import { font, logoFontFamily, spacing } from '@/theme';

const SPLASH_DURATION_MS = 2400;

export default function SplashScreen() {
  const status = useAuthStore((s) => s.status);
  const { t } = useTranslation();
  const [minTimeDone, setMinTimeDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeDone(true), SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  // After the splash: first run -> onboarding, PIN set -> lock, else home.
  useEffect(() => {
    if (!minTimeDone || status === 'loading') return;
    if (status === 'setup') router.replace(resumeRoute === '/set-pin' ? '/set-pin' : '/welcome');
    else router.replace(status === 'locked' ? '/lock' : '/home');
  }, [minTimeDone, status]);

  return (
    <Screen background="splash">
      <View style={styles.center}>
        <SplashLogo />
        <Text style={styles.brand} accessibilityRole="header">
          HashGuard
        </Text>
        <Text style={styles.tagline}>{t('splash.tagline')}</Text>
        <LoadingDots />
      </View>
      <Text style={styles.footer}>{t('splash.footer')}</Text>
    </Screen>
  );
}

const LOGO = 184;
const INNER = 150;

function SplashLogo() {
  return (
    <View style={styles.logoWrap} accessible accessibilityLabel="HashGuard logo">
      {/* Soft white halo behind the logo */}
      <View style={styles.halo} />

      <View style={styles.logoShadow}>
        <Svg width={LOGO} height={LOGO}>
          <Defs>
            <LinearGradient id="ring" x1="0.21" y1="0.09" x2="0.79" y2="0.91">
              <Stop offset="0" stopColor="#F8C9E4" />
              <Stop offset="1" stopColor="#EDA9D4" />
            </LinearGradient>
            {/* Inner white glow on the face of the logo */}
            <RadialGradient id="innerGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0.7" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.65} />
            </RadialGradient>
          </Defs>
          <Circle cx={LOGO / 2} cy={LOGO / 2} r={LOGO / 2} fill="url(#ring)" />
          <Circle cx={LOGO / 2} cy={LOGO / 2} r={INNER / 2} fill="#F9DEEE" />
          <Circle cx={LOGO / 2} cy={LOGO / 2} r={INNER / 2} fill="url(#innerGlow)" />
          {/* Sparkle dots on the ring */}
          <Circle cx={157.8} cy={40} r={5.1} fill="#FFFFFF" />
          <Circle cx={28.2} cy={147} r={3.6} fill="#FFFFFF" />
        </Svg>
        <Text style={styles.logoLetter}>H</Text>
      </View>
    </View>
  );
}

function LoadingDots() {
  const { t } = useTranslation();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 1200,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [progress]);

  return (
    <View style={styles.dots} accessibilityLabel={t('splash.loading')}>
      {[0, 1, 2].map((i) => {
        // Each dot peaks a third of the cycle after the previous one.
        const start = i / 3;
        const peak = start + 1 / 6;
        const end = start + 1 / 3;
        const input = [0, start, peak, end, 1];
        return (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              {
                opacity: progress.interpolate({ inputRange: input, outputRange: [0.45, 0.45, 1, 0.45, 0.45] }),
                transform: [
                  { translateY: progress.interpolate({ inputRange: input, outputRange: [0, 0, -3, 0, 0] }) },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  logoWrap: {
    width: LOGO,
    height: LOGO,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    top: 34,
    left: (LOGO - 260) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  logoShadow: {
    width: LOGO,
    height: LOGO,
    borderRadius: LOGO / 2,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 26px 28px rgba(191, 104, 166, 0.27)',
  },
  logoLetter: {
    position: 'absolute',
    fontFamily: logoFontFamily,
    fontSize: 60,
    color: '#6244B5',
    transform: [{ rotate: '-4deg' }],
  },
  brand: {
    marginTop: spacing.xxxl,
    marginBottom: spacing.xs,
    fontFamily: font('extrabold'),
    fontSize: 32,
    lineHeight: 44,
    letterSpacing: -1.4,
    color: '#493783',
    textAlign: 'center',
  },
  tagline: {
    fontFamily: font('regular'),
    fontSize: 15,
    lineHeight: 22,
    color: '#988C9B',
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 28,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D7C2F1',
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    fontFamily: font('regular'),
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 0.24,
    color: '#B2A7B5',
    textAlign: 'center',
  },
});
