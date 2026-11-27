// Set or change the 4-digit PIN. Not in Figma; reuses the lock-screen keypad.
//   /set-pin               -> onboarding: create a PIN (or skip)
//   /set-pin?mode=change   -> from Settings: current PIN, then new PIN twice
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PinPad, PIN_LENGTH } from '@/components/features/PinPad';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { colors, radius, shadows, spacing, textStyle } from '@/theme';

type Step = 'current' | 'new' | 'confirm';

const copy: Record<Step, { title: string; prompt: string }> = {
  current: { title: 'Change PIN', prompt: 'Enter your current PIN' },
  new: { title: 'Create a PIN', prompt: 'Choose a 4-digit PIN' },
  confirm: { title: 'Confirm your PIN', prompt: 'Enter the same PIN again' },
};

export default function SetPinScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const changing = mode === 'change';
  const hasPin = useAuthStore((s) => s.hasPin);
  const verify = useAuthStore((s) => s.verify);
  const createPin = useAuthStore((s) => s.createPin);
  const skipPin = useAuthStore((s) => s.skipPin);

  const [step, setStep] = useState<Step>(changing && hasPin ? 'current' : 'new');
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Ref so saving does not re-run (and cancel) the effect below.
  const saving = useRef(false);

  useEffect(() => {
    if (pin.length !== PIN_LENGTH || saving.current) return;
    let cancelled = false;
    const entered = pin;

    const run = async () => {
      if (step === 'current') {
        const result = await verify(entered);
        if (cancelled) return;
        setPin('');
        if (result.ok) {
          setStep('new');
        } else {
          setError(
            result.reason === 'locked'
              ? 'Too many attempts. Please try again later.'
              : `That PIN is not right. ${result.attemptsLeft} attempts left.`,
          );
        }
        return;
      }
      if (step === 'new') {
        setFirst(entered);
        setPin('');
        setStep('confirm');
        return;
      }
      // confirm
      if (entered !== first) {
        setError('The PINs did not match. Please try again.');
        setFirst('');
        setPin('');
        setStep('new');
        return;
      }
      saving.current = true;
      setBusy(true);
      await createPin(entered);
      if (changing) router.back();
      else router.replace('/home');
    };

    // Short pause so the last dot is visible before the screen changes.
    const timer = setTimeout(run, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [pin, step, first, changing, verify, createPin]);

  const skip = async () => {
    await skipPin();
    router.replace('/home');
  };

  return (
    <ScrollScreen background="lock">
      <ScreenHeader
        title={changing && step !== 'current' ? 'New PIN' : copy[step].title}
        subtitle="Keeps the app private on this phone"
        onBack
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{copy[step].prompt}</Text>
        <PinPad
          value={pin}
          onChange={(v) => {
            setError(null);
            setPin(v);
          }}
          disabled={busy}
        />
        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>

      <Text style={styles.note}>
        Your PIN is never stored. Only a scrambled fingerprint of it is kept in this phone’s secure storage.
      </Text>

      {!changing ? (
        <Button label="Skip for now" variant="ghost" onPress={skip} style={styles.skip} />
      ) : null}
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.sheet,
    borderWidth: 1,
    borderColor: '#E8E0EB',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    alignItems: 'center',
    ...shadows.sheet,
  },
  cardTitle: { ...textStyle('bodyStrong'), color: '#5E546B', textAlign: 'center' },
  error: { ...textStyle('caption'), fontSize: 13, color: colors.danger, marginTop: spacing.md, textAlign: 'center' },
  note: { ...textStyle('caption'), color: colors.textSecondary, textAlign: 'center', marginTop: spacing.lg },
  skip: { alignSelf: 'center', marginTop: spacing.sm },
});
