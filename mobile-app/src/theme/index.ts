// Single entry point for design tokens: import { theme } from '@/theme'.
import { colors, gradients, palette } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { minTouchTarget, screenPadding, spacing } from './spacing';
import { fontFamilies, textVariants } from './typography';

export const theme = {
  colors,
  gradients,
  palette,
  spacing,
  screenPadding,
  minTouchTarget,
  radius,
  shadows,
  fontFamilies,
  textVariants,
} as const;

export type Theme = typeof theme;

export * from './colors';
export * from './radius';
export * from './shadows';
export * from './spacing';
export * from './typography';
