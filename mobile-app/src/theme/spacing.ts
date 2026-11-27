// 4-point spacing scale. Figma uses 20 px screen padding and 9–12 px gaps
// between cards.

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

/** Gap between cards in a grid or stack. */
export const cardGap = 10;

/** Minimum touch target size (accessibility). */
export const minTouchTarget = 48;

/** Floating bottom nav: inset from screen edges and its height. */
export const bottomNav = {
  inset: 10,
  height: 72,
} as const;

export type SpacingName = keyof typeof spacing;
