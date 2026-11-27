// Colour palette for the pastel pink / lavender / purple design system.
// Keep warning colours soft and use them sparingly.

export const palette = {
  white: '#FFFFFF',
  blush50: '#FFF8FB',
  pink100: '#FCE4F1',
  pink200: '#F8C8E2',
  lavender50: '#F6F1FD',
  lavender100: '#E9DDFB',
  purple500: '#6547B8',
  purple700: '#49348C',
  ink900: '#393047',
  ink500: '#82778E',
  ink300: '#B8AFC2',
  line: '#EFE6F3',
  mint100: '#E3F5EA',
  mint700: '#2F8A57',
  peach100: '#FDEBDD',
  peach700: '#B5662A',
  rose100: '#FBE3E6',
  rose700: '#B0435A',
} as const;

export const colors = {
  // Surfaces
  background: palette.blush50,
  surface: palette.white,
  surfaceMuted: palette.lavender50,
  surfaceTint: palette.lavender100,
  surfacePink: palette.pink100,

  // Brand
  primary: palette.purple500,
  primaryDark: palette.purple700,
  primarySoft: palette.lavender100,
  accent: palette.pink200,
  onPrimary: palette.white,

  // Text
  text: palette.ink900,
  textSecondary: palette.ink500,
  textMuted: palette.ink300,
  textOnTint: palette.purple700,

  // Lines
  border: palette.line,
  divider: palette.line,

  // Status (soft pastels)
  success: palette.mint700,
  successSoft: palette.mint100,
  warning: palette.peach700,
  warningSoft: palette.peach100,
  danger: palette.rose700,
  dangerSoft: palette.rose100,

  // Overlays
  overlay: 'rgba(57, 48, 71, 0.35)',
  shadow: palette.purple700,
} as const;

/** Gradient stops used on hero cards and primary buttons. */
export const gradients = {
  hero: [palette.pink100, palette.lavender100],
  primary: [palette.purple500, palette.purple700],
} as const;

export type ColorName = keyof typeof colors;
