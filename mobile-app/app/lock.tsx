// Lock screen (Figma: "Pin Code"). PIN keypad with optional fingerprint
// unlock and a Quick Exit button.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import FingerprintIcon from '../assets/icons/lock-fingerprint.svg';
import PadlockIcon from '../assets/icons/lock-padlock-small.svg';
import QuickExitIcon from '../assets/icons/lock-quick-exit.svg';
import ShieldIcon from '../assets/icons/lock-shield.svg';
import { Screen } from '@/components/layout/Screen';
import { BrandMark } from '@/components/ui/BrandMark';
import { PinPad } from '@/components/features/PinPad';
import { GradientView } from '@/components/ui/GradientView';
import { getAttempts } from '@/services/auth';
import { quickExit } from '@/hooks/useQuickExit';
import { useAuthStore } from '@/store/useAuthStore';
import { colors, radius, screenPadding, shadows, spacing, textStyle } from '@/theme';

function formatWait(ms: number) {
  const s = Math.ceil(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
}

export default function LockScreen() {
  const status = useAuthStore((s) => s.status);
  const { t } = useTranslation();
  const pinLength = useAuthStore((s) => s.pinLength);
  const verify = useAuthStore((s) => s.verify);
  const unlockWithBiometrics = useAuthStore((s) => s.unlockWithBiometrics);
  const canUseBiometrics = useAuthStore((s) => s.prefs.biometrics && s.biometricsAvailable);

  const [pin, setPin] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  const promptedBiometrics = useRef(false);
  const lockedOut = lockedUntil > now;

  // Leave once unlocked (or if there is nothing to unlock).
  useEffect(() => {
    if (status === 'unlocked') router.replace('/home');
    if (status === 'setup') router.replace('/welcome');
  }, [status]);

  // Restore a lockout that was still running when the app closed.
  useEffect(() => {
    getAttempts().then((a) => setLockedUntil(a.lockoutUntil));
  }, []);

  // Tick the countdown while locked out.
  useEffect(() => {
    if (!lockedOut) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [lockedOut]);

  // Offer fingerprint once when the screen opens, if it is turned on.
  useEffect(() => {
    if (status === 'locked' && canUseBiometrics && !promptedBiometrics.current) {
      promptedBiometrics.current = true;
      unlockWithBiometrics();
    }
  }, [status, canUseBiometrics, unlockWithBiometrics]);

  useEffect(() => {
    if (pin.length !== pinLength) return;
    let cancelled = false;
    verify(pin).then((result) => {
      if (cancelled) return;
      if (result.ok) {
        // Emergency PIN (decoy): show the harmless Notes screen, still locked.
        if (result.duress === 'decoy') {
          setPin('');
          router.replace('/neutral');
        }
        return;
      }
      setPin('');
      if (result.reason === 'locked') {
        setLockedUntil(Date.now() + result.retryInMs);
        setNow(Date.now());
        setMessage(null);
      } else {
        setMessage(t('lock.incorrect', { count: result.attemptsLeft }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pin, pinLength, verify, t]);

  return (
    <Screen background="lock" style={styles.screen}>
      <View style={styles.header}>
        <BrandMark size={36} />
        <Pressable
          onPress={quickExit}
          style={styles.quickExit}
          accessibilityRole="button"
          accessibilityLabel={t('common.quickExit')}
          hitSlop={6}
        >
          <QuickExitIcon />
        </Pressable>
      </View>

      <View style={styles.hero}>
        <View style={styles.illustration}>
          <GradientView
            colors={['#F7D8EB', '#E5D8FF']}
            angle={141}
            style={styles.illustrationBlob}
          />
          <ShieldIcon style={styles.illustrationIcon} />
        </View>
        <Text style={styles.eyebrow}>{t('lock.eyebrow')}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {t('lock.title')}
        </Text>
        <Text style={styles.subtitle}>{t('lock.subtitle')}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('lock.prompt', { count: pinLength })}</Text>

        <PinPad
          length={pinLength}
          value={pin}
          onChange={(v) => {
            setMessage(null);
            setPin(v);
          }}
          disabled={lockedOut}
        />

        {lockedOut ? (
          <Text style={styles.message} accessibilityRole="alert">
            {t('lock.lockedOut', { time: formatWait(lockedUntil - now) })}
          </Text>
        ) : message ? (
          <Text style={styles.message} accessibilityRole="alert">
            {message}
          </Text>
        ) : null}

        {canUseBiometrics ? (
          <Pressable onPress={unlockWithBiometrics} style={styles.fingerprint} accessibilityRole="button">
            <FingerprintIcon />
            <Text style={styles.fingerprintText}>{t('lock.fingerprint')}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.footer}>
        <PadlockIcon />
        <Text style={styles.footerText}>{t('lock.footer')}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: screenPadding },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quickExit: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  hero: { alignItems: 'center', paddingTop: spacing.md },
  illustration: { width: 132, height: 105, alignItems: 'center', justifyContent: 'center' },
  illustrationBlob: {
    position: 'absolute',
    width: 105,
    height: 85,
    borderBottomRightRadius: 55,
    transform: [{ rotate: '-7deg' }],
  },
  illustrationIcon: { position: 'absolute', left: 29, top: 15.5 },
  eyebrow: {
    ...textStyle('overline'),
    marginTop: spacing.md,
    color: '#A3629A',
    textAlign: 'center',
  },
  title: {
    ...textStyle('display'),
    marginTop: spacing.xs,
    color: '#493685',
    textAlign: 'center',
  },
  subtitle: {
    ...textStyle('body'),
    marginTop: spacing.xs,
    color: '#978E9C',
    textAlign: 'center',
  },

  card: {
    marginTop: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.sheet,
    borderWidth: 1,
    borderColor: '#E8E0EB',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    alignItems: 'center',
    ...shadows.sheet,
  },
  cardTitle: { ...textStyle('bodyStrong'), color: '#5E546B', textAlign: 'center' },
  fingerprint: {
    marginTop: spacing.md,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  message: { ...textStyle('caption'), fontSize: 13, color: colors.danger, textAlign: 'center', marginTop: spacing.md },
  fingerprintText: { ...textStyle('label'), color: '#6948BD' },

  footer: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: { ...textStyle('caption'), color: '#AAA1AD' },
});
