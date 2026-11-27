// Emergency PIN: a second PIN for when someone forces the person to unlock
// HashGuard. Entering it on the lock screen either opens the harmless Notes
// screen (the app stays locked) or quietly deletes everything and opens an
// empty app. It has the same length as the main PIN so it looks the same.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PinPad } from '@/components/features/PinPad';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { DuressAction } from '@/services/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { confirm } from '@/utils/confirm';
import { colors, radius, shadows, spacing, textStyle } from '@/theme';

type Step = 'intro' | 'new' | 'confirm';
const actions: DuressAction[] = ['decoy', 'wipe'];

export default function EmergencyPinScreen() {
  const { t } = useTranslation();
  const hasPin = useAuthStore((s) => s.hasPin);
  const pinLength = useAuthStore((s) => s.pinLength);
  const current = useAuthStore((s) => s.duress);
  const setDuress = useAuthStore((s) => s.setDuress);
  const removeDuress = useAuthStore((s) => s.removeDuress);

  const [step, setStep] = useState<Step>('intro');
  const [action, setAction] = useState<DuressAction>(current ?? 'decoy');
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const saving = useRef(false);

  useEffect(() => {
    if (pin.length !== pinLength || saving.current) return;
    const entered = pin;
    const timer = setTimeout(async () => {
      if (step === 'new') {
        setFirst(entered);
        setPin('');
        setStep('confirm');
        return;
      }
      if (entered !== first) {
        setError(t('setPin.mismatch'));
        setFirst('');
        setPin('');
        setStep('new');
        return;
      }
      saving.current = true;
      try {
        await setDuress(entered, action);
        router.back();
      } catch (e) {
        saving.current = false;
        setFirst('');
        setPin('');
        setStep('new');
        setError(e instanceof Error && e.message === 'same-as-main' ? t('emergency.sameAsMain') : t('emergency.failed'));
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [pin, pinLength, step, first, action, setDuress, t]);

  const turnOff = async () => {
    const ok = await confirm({
      title: t('emergency.offTitle'),
      message: t('emergency.offBody'),
      confirmLabel: t('emergency.offConfirm'),
    });
    if (ok) {
      await removeDuress();
      router.back();
    }
  };

  if (!hasPin) {
    return (
      <ScrollScreen>
        <ScreenHeader title={t('emergency.title')} onBack />
        <Text style={styles.body}>{t('emergency.needPin')}</Text>
        <Button variant="cta" label={t('settings.setPin')} fullWidth onPress={() => router.replace('/set-pin')} style={styles.cta} />
      </ScrollScreen>
    );
  }

  if (step !== 'intro') {
    return (
      <ScrollScreen background="lock">
        <ScreenHeader
          title={t('emergency.title')}
          subtitle={action === 'wipe' ? t('emergency.wipeShort') : t('emergency.decoyShort')}
          onBack={() => {
            setPin('');
            setFirst('');
            setStep('intro');
          }}
        />
        <View style={styles.padCard}>
          <Text style={styles.prompt}>
            {step === 'new' ? t('emergency.promptNew', { count: pinLength }) : t('setPin.promptConfirm')}
          </Text>
          <PinPad
            length={pinLength}
            value={pin}
            onChange={(v) => {
              setError(null);
              setPin(v);
            }}
          />
          {error ? (
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}
        </View>
        <Text style={styles.note}>{t('emergency.mustDiffer')}</Text>
      </ScrollScreen>
    );
  }

  return (
    <ScrollScreen>
      <ScreenHeader title={t('emergency.title')} subtitle={t('emergency.subtitle')} onBack />

      <Card rounded={radius.list} style={styles.card}>
        <Text style={styles.body}>{t('emergency.explain')}</Text>
      </Card>

      <Text style={styles.label}>{t('emergency.whatHappens')}</Text>
      <View style={styles.options} accessibilityRole="radiogroup">
        {actions.map((a) => {
          const selected = a === action;
          return (
            <Pressable
              key={a}
              onPress={() => setAction(a)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>{a === 'wipe' ? t('emergency.wipeTitle') : t('emergency.decoyTitle')}</Text>
                <Text style={styles.optionBody}>{a === 'wipe' ? t('emergency.wipeBody') : t('emergency.decoyBody')}</Text>
              </View>
              <View style={[styles.radio, selected && styles.radioSelected]} />
            </Pressable>
          );
        })}
      </View>

      {action === 'wipe' ? (
        <View style={styles.warn}>
          <Text style={styles.warnText}>{t('emergency.wipeWarning')}</Text>
        </View>
      ) : null}

      <Button
        variant="cta"
        label={current ? t('emergency.change') : t('emergency.set')}
        fullWidth
        onPress={() => setStep('new')}
        style={styles.cta}
      />
      {current ? <Button variant="ghost" label={t('emergency.turnOff')} onPress={turnOff} style={styles.off} /> : null}
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.lg, padding: spacing.lg },
  body: { ...textStyle('body'), fontSize: 14, color: colors.textBody },
  label: { ...textStyle('label'), color: '#63586C', marginTop: spacing.xl, marginBottom: spacing.sm },
  options: { gap: spacing.sm + 2 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionSelected: { borderColor: '#9B78DD', backgroundColor: '#FCF9FF' },
  optionText: { flex: 1 },
  optionTitle: { ...textStyle('bodyStrong'), color: colors.text },
  optionBody: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary, marginTop: 2 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: '#D7CCE0' },
  radioSelected: { borderWidth: 6, borderColor: colors.primary },
  warn: { marginTop: spacing.md, padding: spacing.md + 2, borderRadius: radius.md + 4, backgroundColor: colors.dangerSoft },
  warnText: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.danger },
  cta: { marginTop: spacing.xl },
  off: { alignSelf: 'center', marginTop: spacing.sm },
  padCard: {
    marginTop: spacing.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.sheet,
    borderWidth: 1,
    borderColor: '#E8E0EB',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    alignItems: 'center',
    ...shadows.sheet,
  },
  prompt: { ...textStyle('bodyStrong'), color: '#5E546B', textAlign: 'center' },
  error: { ...textStyle('caption'), fontSize: 13, color: colors.danger, marginTop: spacing.md, textAlign: 'center' },
  note: { ...textStyle('caption'), color: colors.textSecondary, textAlign: 'center', marginTop: spacing.lg },
});
