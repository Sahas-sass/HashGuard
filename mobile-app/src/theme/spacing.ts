// 4-point spacing scale.

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

/** Horizontal padding for screen content. */
export const screenPadding = spacing.xl;

/** Minimum touch target size (accessibility). */
export const minTouchTarget = 48;

export type SpacingName = keyof typeof spacing;
