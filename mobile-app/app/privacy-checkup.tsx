// Privacy Check-up. Not in Figma; uses the Safety Plan checklist styling.
// Everyday privacy habits to review, with a short tip for each.
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import CheckPurple from '../assets/icons/check-purple.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useDataStore } from '@/store/useDataStore';
import { colors, radius, spacing, textStyle } from '@/theme';

const ITEM_COUNT = 5;

export default function PrivacyCheckupScreen() {
  const { t } = useTranslation();
  const items = Array.from({ length: ITEM_COUNT }, (_, i) => ({ title: t(`privacy.i${i}.title`), tip: t(`privacy.i${i}.tip`) }));
  // Ticks are saved on the device ("privacy:0", "privacy:1", …).
  const checked = useDataStore((s) => s.checked);
  const toggleChecked = useDataStore((s) => s.toggleChecked);
  const doneCount = items.filter((_, i) => checked.has(`privacy:${i}`)).length;

  return (
    <ScrollScreen>
      <ScreenHeader title={t('privacy.title')} subtitle={t('privacy.reviewed', { count: doneCount, total: items.length })} onBack />
      <View style={styles.progress}>
        <ProgressBar progress={doneCount / items.length} label={t('privacy.reviewed', { count: doneCount, total: items.length })} />
      </View>

      <Text style={styles.intro}>{t('privacy.intro')}</Text>

      <View style={styles.list}>
        {items.map((item, i) => {
          const isDone = checked.has(`privacy:${i}`);
          return (
            <Pressable
              key={item.title}
              onPress={() => toggleChecked(`privacy:${i}`)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <View style={[styles.box, isDone && styles.boxChecked]}>{isDone ? <CheckPurple /> : null}</View>
              <View style={styles.text}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.tip}>{item.tip}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {doneCount === items.length ? (
        <View style={styles.done} accessibilityLiveRegion="polite">
          <Text style={styles.doneText}>{t('privacy.done')}</Text>
        </View>
      ) : null}
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  progress: { marginTop: spacing.md },
  intro: { ...textStyle('body'), fontSize: 14, color: colors.textSecondary, marginTop: spacing.lg },
  list: { marginTop: spacing.lg, gap: spacing.sm + 2 },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: '#FAF7FC' },
  box: {
    width: 28,
    height: 28,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#D9CFDF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: '#EAE1FB', borderColor: '#EAE1FB' },
  text: { flex: 1 },
  title: { ...textStyle('bodyStrong'), color: colors.text },
  tip: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary, marginTop: 2 },
  done: { marginTop: spacing.lg, padding: spacing.lg, borderRadius: radius.md + 2, backgroundColor: colors.successSoft },
  doneText: { ...textStyle('bodyStrong'), color: colors.success, textAlign: 'center' },
});
