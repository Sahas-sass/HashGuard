// Lock screen (Figma: "Pin Code"). PIN keypad with optional fingerprint
// unlock and a Quick Exit button.
import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import FingerprintIcon from '../assets/icons/lock-fingerprint.svg';
import PadlockIcon from '../assets/icons/lock-padlock-small.svg';
import QuickExitIcon from '../assets/icons/lock-quick-exit.svg';
import ShieldIcon from '../assets/icons/lock-shield.svg';
import { Screen } from '@/components/layout/Screen';
import { BrandMark } from '@/components/ui/BrandMark';
import { GradientView } from '@/components/ui/GradientView';
import { colors, fontFamilyFor, gradients, radius, screenPadding, shadows, spacing, textStyle } from '@/theme';

const PIN_LENGTH = 4;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'] as const;

function unlock() {
  router.replace('/home');
}

export default function LockScreen() {
  const [pin, setPin] = useState('');
  const [canUseBiometrics, setCanUseBiometrics] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    LocalAuthentication.hasHardwareAsync()
      .then(async (hasHardware) => hasHardware && (await LocalAuthentication.isEnrolledAsync()))
      .then(setCanUseBiometrics)
      .catch(() => setCanUseBiometrics(false));
  }, []);

  useEffect(() => {
    if (pin.length === PIN_LENGTH) {
      // Frontend prototype: any 4-digit PIN unlocks. Checking against the
      // saved PIN comes with the auth store.
      const timer = setTimeout(unlock, 150);
      return () => clearTimeout(timer);
    }
  }, [pin]);

  const press = (key: (typeof KEYS)[number]) => {
    if (key === 'delete') setPin((p) => p.slice(0, -1));
    else if (key) setPin((p) => (p.length < PIN_LENGTH ? p + key : p));
  };

  const useFingerprint = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock HashGuard',
      cancelLabel: 'Use PIN',
    });
    if (result.success) unlock();
  };

  return (
    <Screen background="lock" style={styles.screen}>
      <View style={styles.header}>
        <BrandMark size={36} />
        <Pressable
          onPress={() => router.replace('/neutral')}
          style={styles.quickExit}
          accessibilityRole="button"
          accessibilityLabel="Quick exit"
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
        <Text style={styles.eyebrow}>A private space for you</Text>
        <Text style={styles.title} accessibilityRole="header">
          You are safe here.
        </Text>
        <Text style={styles.subtitle}>This is not your fault. You deserve support.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Enter your 4-digit PIN</Text>

        <View
          style={styles.dots}
          accessibilityLabel={`${pin.length} of ${PIN_LENGTH} digits entered`}
        >
          {Array.from({ length: PIN_LENGTH }, (_, i) => (
            <View key={i} style={[styles.dot, i < pin.length && styles.dotFilled]} />
          ))}
        </View>

        <View style={styles.keypad}>
          {KEYS.map((key, i) =>
            key === '' ? (
              <View key={i} style={styles.keySlot} />
            ) : (
              <View key={i} style={styles.keySlot}>
                <Pressable
                  onPress={() => press(key)}
                  accessibilityRole="button"
                  accessibilityLabel={key === 'delete' ? 'Delete last digit' : `Enter ${key}`}
                  style={({ pressed }) => [styles.keyPress, pressed && styles.keyPressed]}
                >
                  {key === 'delete' ? (
                    <View style={styles.key}>
                      <Text style={styles.deleteText}>⌫</Text>
                    </View>
                  ) : (
                    <GradientView colors={gradients.keypad.colors} angle={gradients.keypad.angle} style={styles.key}>
                      <Text style={styles.keyText}>{key}</Text>
                    </GradientView>
                  )}
                </Pressable>
              </View>
            ),
          )}
        </View>

        {canUseBiometrics || Platform.OS === 'web' ? (
          <Pressable
            onPress={useFingerprint}
            disabled={!canUseBiometrics}
            style={styles.fingerprint}
            accessibilityRole="button"
            accessibilityHint={canUseBiometrics ? undefined : 'Not available in the browser'}
          >
            <FingerprintIcon />
            <Text style={styles.fingerprintText}>Use fingerprint</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.footer}>
        <PadlockIcon />
        <Text style={styles.footerText}>Your PIN and evidence stay on this device.</Text>
      </View>
    </Screen>
  );
}

const KEY = 64;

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
  dots: {
    flexDirection: 'row',
    gap: 18,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.pinDot,
  },
  dotFilled: { backgroundColor: colors.primary, borderColor: colors.primary },
  keypad: {
    width: KEY * 3 + 44 * 2,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 44,
    rowGap: 12,
  },
  keySlot: { width: KEY, height: KEY },
  keyPress: { borderRadius: KEY / 2 },
  keyPressed: { opacity: 0.6, transform: [{ scale: 0.96 }] },
  key: {
    width: KEY,
    height: KEY,
    borderRadius: KEY / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: { ...textStyle('keypad'), color: colors.keypadText },
  deleteText: { fontFamily: fontFamilyFor('en', 'semibold'), fontSize: 24, color: colors.keypadMuted },
  fingerprint: {
    marginTop: spacing.md,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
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
