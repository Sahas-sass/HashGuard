// Auto-lock: how long HashGuard may stay in the background before it asks
// for the PIN again.
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { LOCK_AFTER_OPTIONS } from '@/services/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { lockAfterLabel } from '@/utils/lockLabel';
import { colors, radius, spacing, textStyle } from '@/theme';

export default function AutoLockScreen() {
  const { t } = useTranslation();
  const value = useAuthStore((s) => s.prefs.lockAfterMs);
  const setLockAfter = useAuthStore((s) => s.setLockAfter);

  return (
    <ScrollScreen>
      <ScreenHeader title={t('autoLock.title')} subtitle={t('autoLock.subtitle')} onBack />
      <View style={styles.options} accessibilityRole="radiogroup">
        {LOCK_AFTER_OPTIONS.map((ms) => {
          const selected = ms === value;
          return (
            <Pressable
              key={ms}
              onPress={async () => {
                await setLockAfter(ms);
                router.back();
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text style={styles.optionText}>{lockAfterLabel((k) => t(k), ms)}</Text>
              <View style={[styles.radio, selected && styles.radioSelected]} />
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.note}>{t('autoLock.note')}</Text>
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  options: { marginTop: spacing.xl, gap: spacing.sm + 2 },
  option: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionSelected: { borderColor: '#9B78DD', backgroundColor: '#FCF9FF' },
  optionText: { ...textStyle('body'), color: colors.text, flex: 1 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: '#D7CCE0' },
  radioSelected: { borderWidth: 6, borderColor: colors.primary },
  note: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.lg },
});
