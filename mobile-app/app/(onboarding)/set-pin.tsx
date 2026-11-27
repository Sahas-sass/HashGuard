// Set or change the PIN (4 digits, or 6 if chosen). Not in Figma; reuses the lock-screen keypad.
//   /set-pin               -> onboarding: create a PIN (or skip)
//   /set-pin?mode=change   -> from Settings: current PIN, then new PIN twice
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { PinPad } from '@/components/features/PinPad';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { colors, radius, shadows, spacing, textStyle } from '@/theme';

type Step = 'current' | 'new' | 'confirm';

const copy: Record<Step, { title: string; prompt: string }> = {
  current: { title: 'setPin.titleChange', prompt: 'setPin.promptCurrent' },
  new: { title: 'setPin.titleCreate', prompt: 'setPin.promptNew' },
  confirm: { title: 'setPin.titleConfirm', prompt: 'setPin.promptConfirm' },
};

export default function SetPinScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const changing = mode === 'change';
  const { t } = useTranslation();
  const hasPin = useAuthStore((s) => s.hasPin);
  const savedLength = useAuthStore((s) => s.pinLength);
  const verifyMain = useAuthStore((s) => s.verifyMain);
  const createPin = useAuthStore((s) => s.createPin);
  const skipPin = useAuthStore((s) => s.skipPin);

  const [step, setStep] = useState<Step>(changing && hasPin ? 'current' : 'new');
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [newLength, setNewLength] = useState<4 | 6>(4);
  // The current PIN keeps its saved length; a new PIN uses the chosen one.
  const length = step === 'current' ? savedLength : newLength;
  // Ref so saving does not re-run (and cancel) the effect below.
  const saving = useRef(false);

  useEffect(() => {
    if (pin.length !== length || saving.current) return;
    let cancelled = false;
    const entered = pin;

    const run = async () => {
      if (step === 'current') {
        const result = await verifyMain(entered);
        if (cancelled) return;
        setPin('');
        if (result.ok) {
          setStep('new');
        } else {
          setError(
            result.reason === 'locked'
              ? t('setPin.tooMany')
              : t('setPin.wrongCurrent', { count: result.attemptsLeft }),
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
        setError(t('setPin.mismatch'));
        setFirst('');
        setPin('');
        setStep('new');
        return;
      }
      saving.current = true;
      setBusy(true);
      try {
        await createPin(entered);
      } catch (e) {
        saving.current = false;
        setBusy(false);
        setFirst('');
        setPin('');
        setStep('new');
        setError(e instanceof Error && e.message === 'same-as-emergency' ? t('setPin.sameAsEmergency') : t('setPin.mismatch'));
        return;
      }
      if (changing) router.back();
      else router.replace('/home');
    };

    // Short pause so the last dot is visible before the screen changes.
    const timer = setTimeout(run, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [pin, length, step, first, changing, verifyMain, createPin, t]);

  const skip = async () => {
    await skipPin();
    router.replace('/home');
  };

  return (
    <ScrollScreen background="lock">
      <ScreenHeader
        title={changing && step !== 'current' ? t('setPin.titleNew') : t(copy[step].title)}
        subtitle={t('setPin.subtitle')}
        onBack
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t(copy[step].prompt, { count: length })}</Text>
        <PinPad
          length={length}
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
        {step === 'new' ? (
          <Button
            variant="ghost"
            label={newLength === 4 ? t('setPin.use6') : t('setPin.use4')}
            onPress={() => {
              setPin('');
              setNewLength(newLength === 4 ? 6 : 4);
            }}
            style={styles.lengthToggle}
          />
        ) : null}
      </View>

      <Text style={styles.note}>
        {t('setPin.note')}
      </Text>

      {!changing ? (
        <Button label={t('setPin.skip')} variant="ghost" onPress={skip} style={styles.skip} />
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
  lengthToggle: { marginTop: spacing.sm },
});
