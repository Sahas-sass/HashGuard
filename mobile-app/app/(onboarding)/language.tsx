// Onboarding 2: choose Sinhala, Tamil or English. Not in Figma; uses the
// Add Evidence option styling. Each name is shown in its own script.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ArrowRightWhite from '../../assets/icons/arrow-right-white.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Button } from '@/components/ui/Button';
import { appLanguage, applyLanguage, languageNames, saveLanguage, type Language } from '@/i18n/language';
import { colors, fontFamilyFor, radius, spacing, textStyle } from '@/theme';

const languages = (['si', 'ta', 'en'] as const).map((value) => ({ value, ...languageNames[value] }));

export default function LanguageScreen() {
  // /language?from=settings returns to Settings instead of continuing onboarding.
  const { from } = useLocalSearchParams<{ from?: string }>();
  const fromSettings = from === 'settings';
  const { t } = useTranslation();
  const [language, setLanguage] = useState<Language>(appLanguage);
  const [busy, setBusy] = useState(false);

  const next = async () => {
    if (language === appLanguage) {
      if (fromSettings) router.back();
      else router.push('/set-pin');
      return;
    }
    // A different language: save it and restart so every screen and font
    // switches. Onboarding resumes at PIN setup afterwards.
    setBusy(true);
    await saveLanguage(language, fromSettings ? undefined : '/set-pin');
    await applyLanguage();
  };

  return (
    <ScrollScreen background="lock">
      <ScreenHeader title={t('language.title')} subtitle={t('language.subtitle')} onBack />

      <View style={styles.options} accessibilityRole="radiogroup">
        {languages.map((l) => {
          const selected = l.value === language;
          return (
            <Pressable
              key={l.value}
              onPress={() => setLanguage(l.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={l.english}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <View style={styles.text}>
                <Text style={[styles.native, { fontFamily: fontFamilyFor(l.value, 'semibold') }]}>{l.native}</Text>
                {l.value !== 'en' ? <Text style={styles.english}>{l.english}</Text> : null}
              </View>
              <View style={[styles.radio, selected && styles.radioSelected]} />
            </Pressable>
          );
        })}
      </View>

      <Button
        variant="cta"
        label={t('common.continue')}
        iconRight={<ArrowRightWhite />}
        fullWidth
        loading={busy}
        onPress={next}
        style={styles.cta}
      />
      {language !== appLanguage ? <Text style={styles.note}>{t('language.restartNote')}</Text> : null}
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  options: { marginTop: spacing.xl, gap: spacing.sm + 2 },
  option: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionSelected: { borderColor: '#9B78DD', backgroundColor: '#FCF9FF' },
  text: { flex: 1 },
  native: { fontSize: 18, lineHeight: 28, color: colors.text },
  english: { ...textStyle('caption'), color: colors.textSecondary },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: '#D7CCE0' },
  radioSelected: { borderWidth: 6, borderColor: colors.primary },
  cta: { marginTop: spacing.xxl },
  note: { ...textStyle('caption'), color: colors.textSecondary, textAlign: 'center', marginTop: spacing.md },
});
