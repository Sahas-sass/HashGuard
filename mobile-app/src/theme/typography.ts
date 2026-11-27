// Typography built on Noto Sans, with Sinhala and Tamil variants so all
// three languages render reliably.
import type { TextStyle } from 'react-native';

export type Language = 'en' | 'si' | 'ta';
export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold';

/** Font family names, as registered with `useFonts` in the root layout. */
export const fontFamilies: Record<Language, Record<FontWeight, string>> = {
  en: {
    regular: 'NotoSans_400Regular',
    medium: 'NotoSans_500Medium',
    semibold: 'NotoSans_600SemiBold',
    bold: 'NotoSans_700Bold',
  },
  si: {
    regular: 'NotoSansSinhala_400Regular',
    medium: 'NotoSansSinhala_500Medium',
    semibold: 'NotoSansSinhala_600SemiBold',
    bold: 'NotoSansSinhala_700Bold',
  },
  ta: {
    regular: 'NotoSansTamil_400Regular',
    medium: 'NotoSansTamil_500Medium',
    semibold: 'NotoSansTamil_600SemiBold',
    bold: 'NotoSansTamil_700Bold',
  },
};

export function fontFamilyFor(language: Language, weight: FontWeight = 'regular'): string {
  return fontFamilies[language][weight];
}

type Variant = {
  fontSize: number;
  lineHeight: number;
  weight: FontWeight;
  letterSpacing?: number;
  textTransform?: TextStyle['textTransform'];
};

/** Text variants, following the README design-system sizes. */
export const textVariants = {
  display: { fontSize: 28, lineHeight: 36, weight: 'semibold' },
  title: { fontSize: 24, lineHeight: 32, weight: 'semibold' },
  heading: { fontSize: 19, lineHeight: 26, weight: 'semibold' },
  subheading: { fontSize: 16, lineHeight: 22, weight: 'semibold' },
  body: { fontSize: 15, lineHeight: 22, weight: 'regular' },
  bodyStrong: { fontSize: 15, lineHeight: 22, weight: 'medium' },
  label: { fontSize: 13, lineHeight: 18, weight: 'medium' },
  caption: { fontSize: 12, lineHeight: 16, weight: 'regular' },
  overline: {
    fontSize: 11,
    lineHeight: 14,
    weight: 'semibold',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  button: { fontSize: 15, lineHeight: 20, weight: 'semibold' },
} as const satisfies Record<string, Variant>;

export type TextVariant = keyof typeof textVariants;

/**
 * Resolve a variant into a text style for the given language.
 * Sinhala and Tamil glyphs are taller, so they get extra line height.
 */
export function textStyle(variant: TextVariant, language: Language = 'en'): TextStyle {
  const v: Variant = textVariants[variant];
  const extraLineHeight = language === 'en' ? 0 : Math.round(v.fontSize * 0.25);
  return {
    fontFamily: fontFamilyFor(language, v.weight),
    fontSize: v.fontSize,
    lineHeight: v.lineHeight + extraLineHeight,
    letterSpacing: v.letterSpacing,
    textTransform: v.textTransform,
  };
}
