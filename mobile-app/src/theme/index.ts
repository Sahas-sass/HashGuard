// Single entry point for design tokens: import { theme } from '@/theme'.
import { backgroundGlows, colors, gradients, palette } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { bottomNav, cardGap, minTouchTarget, screenPadding, spacing } from './spacing';
import { fontFamilies, logoFontFamily, textVariants } from './typography';

export const theme = {
  colors,
  gradients,
  backgroundGlows,
  palette,
  spacing,
  screenPadding,
  cardGap,
  minTouchTarget,
  bottomNav,
  radius,
  shadows,
  fontFamilies,
  logoFontFamily,
  textVariants,
} as const;

export type Theme = typeof theme;

export * from './colors';
export * from './radius';
export * from './shadows';
export * from './spacing';
export * from './typography';
