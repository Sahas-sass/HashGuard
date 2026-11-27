// Onboarding 2: choose Sinhala, Tamil or English. Not in Figma; uses the
// Add Evidence option styling. Each name is shown in its own script.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ArrowRightWhite from '../../assets/icons/arrow-right-white.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Button } from '@/components/ui/Button';
import { colors, fontFamilyFor, radius, spacing, textStyle, type Language } from '@/theme';

const languages: { value: Language; native: string; english: string }[] = [
  { value: 'si', native: 'සිංහල', english: 'Sinhala' },
  { value: 'ta', native: 'தமிழ்', english: 'Tamil' },
  { value: 'en', native: 'English', english: 'English' },
];

export default function LanguageScreen() {
  const [language, setLanguage] = useState<Language>('en');

  return (
    <ScrollScreen background="lock">
      <ScreenHeader title="Choose a language" subtitle="You can change this later in Settings" onBack />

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
        label="Continue"
        iconRight={<ArrowRightWhite />}
        fullWidth
        onPress={() => router.push('/set-pin')}
        style={styles.cta}
      />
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
});
