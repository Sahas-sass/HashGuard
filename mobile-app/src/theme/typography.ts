// Typography: Manrope for English (from the Figma file), with Noto Sans
// Sinhala and Tamil so all three languages render reliably.
//
// Weights and letter-spacing follow Figma. Font sizes follow the README
// design-system scale instead: the Figma frames use very small text
// (7–10 px body), which is too small to read on a real phone.
import { Platform, type TextStyle } from 'react-native';

import { appLanguage, type Language } from '@/i18n/language';

export type { Language };

export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';

/** Font family names, as registered with `useFonts` in the root layout. */
export const fontFamilies: Record<Language, Record<FontWeight, string>> = {
  en: {
    regular: 'Manrope_400Regular',
    medium: 'Manrope_500Medium',
    semibold: 'Manrope_600SemiBold',
    bold: 'Manrope_700Bold',
    extrabold: 'Manrope_800ExtraBold',
  },
  si: {
    regular: 'NotoSansSinhala_400Regular',
    medium: 'NotoSansSinhala_500Medium',
    semibold: 'NotoSansSinhala_600SemiBold',
    bold: 'NotoSansSinhala_700Bold',
    extrabold: 'NotoSansSinhala_700Bold',
  },
  ta: {
    regular: 'NotoSansTamil_400Regular',
    medium: 'NotoSansTamil_500Medium',
    semibold: 'NotoSansTamil_600SemiBold',
    bold: 'NotoSansTamil_700Bold',
    extrabold: 'NotoSansTamil_700Bold',
  },
};

/** Serif used only for the "H" in the logo mark (Georgia in Figma). */
export const logoFontFamily = Platform.select({
  ios: 'Georgia',
  web: 'Georgia, "Times New Roman", serif',
  default: 'serif',
});

export function fontFamilyFor(language: Language, weight: FontWeight = 'regular'): string {
  return fontFamilies[language][weight];
}

/** Font family for the app's current language. */
export function font(weight: FontWeight = 'regular'): string {
  return fontFamilies[appLanguage][weight];
}

type Variant = {
  fontSize: number;
  lineHeight: number;
  weight: FontWeight;
  letterSpacing?: number;
  textTransform?: TextStyle['textTransform'];
};

/** Text variants. Sizes from the README; weight and tracking from Figma. */
export const textVariants = {
  /** Hero / lock-screen headline ("You are safe here."). */
  display: { fontSize: 28, lineHeight: 36, weight: 'extrabold', letterSpacing: -1 },
  /** Screen title ("Settings"). */
  title: { fontSize: 24, lineHeight: 30, weight: 'extrabold', letterSpacing: -0.7 },
  /** Section title ("What would you like to do?"). */
  heading: { fontSize: 19, lineHeight: 26, weight: 'extrabold' },
  /** Group label ("Account", "Privacy & Security"). */
  groupLabel: { fontSize: 16, lineHeight: 22, weight: 'regular' },
  /** Card title ("Quick Safety Check"). */
  subheading: { fontSize: 16, lineHeight: 22, weight: 'bold' },
  body: { fontSize: 15, lineHeight: 22, weight: 'regular' },
  bodyStrong: { fontSize: 15, lineHeight: 22, weight: 'bold' },
  label: { fontSize: 13, lineHeight: 18, weight: 'bold' },
  caption: { fontSize: 12, lineHeight: 17, weight: 'regular' },
  /** Small badge text ("Secured", "Complete"). */
  badge: { fontSize: 11, lineHeight: 14, weight: 'extrabold', letterSpacing: 0.2 },
  /** Eyebrow above headlines ("PRIVACY FIRST"). */
  overline: {
    fontSize: 11,
    lineHeight: 15,
    weight: 'extrabold',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  button: { fontSize: 15, lineHeight: 20, weight: 'bold' },
  /** Bottom-nav labels. */
  tab: { fontSize: 11, lineHeight: 14, weight: 'medium' },
  tabActive: { fontSize: 11, lineHeight: 14, weight: 'extrabold' },
  /** PIN keypad digits. */
  keypad: { fontSize: 24, lineHeight: 30, weight: 'semibold' },
} as const satisfies Record<string, Variant>;

export type TextVariant = keyof typeof textVariants;

/**
 * Resolve a variant into a text style for the given language.
 * Sinhala and Tamil glyphs are taller, so they get extra line height,
 * and letter-spacing is dropped because it breaks their shaping.
 */
export function textStyle(variant: TextVariant, language: Language = appLanguage): TextStyle {
  const v: Variant = textVariants[variant];
  const isLatin = language === 'en';
  const extraLineHeight = isLatin ? 0 : Math.round(v.fontSize * 0.25);
  return {
    fontFamily: fontFamilyFor(language, v.weight),
    fontSize: v.fontSize,
    lineHeight: v.lineHeight + extraLineHeight,
    letterSpacing: isLatin ? v.letterSpacing : undefined,
    textTransform: v.textTransform,
  };
}
