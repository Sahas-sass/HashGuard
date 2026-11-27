// Colour palette taken from the HashGuard Figma file (pastel pink /
// lavender / purple). Keep warning colours soft and use them sparingly.

export const palette = {
  white: '#FFFFFF',

  // Backgrounds
  blush25: '#FFFCFF', // screen background
  blush50: '#FFFBFF', // top of the PIN / lock gradient
  mist100: '#F2EEF7', // canvas behind the screen glows

  // Pinks
  pink50: '#FCEDF5', // support call-out card
  pink100: '#F7E8F2', // pink icon tile, badges
  pink200: '#F8D4E8', // logo gradient start
  pink300: '#F9DFEC', // hero gradient start
  rose500: '#A35E94', // overline / eyebrow text

  // Lavenders
  lavender50: '#F1E9FF', // lavender icon tile
  lavender100: '#E6D8FB', // hero gradient end
  lavender200: '#E5D9FF', // logo gradient end
  lavender400: '#9A7CCC', // PIN dot outline

  // Purples
  purple500: '#7452C8', // primary: buttons, active tab, toggles, links
  purple700: '#493783', // headings, brand wordmark
  purple800: '#4D3E7A', // card titles
  plum700: '#453A65', // keypad digits

  // Ink (neutral text)
  ink900: '#302946', // strong body text
  ink700: '#554A60', // list-row titles
  ink600: '#756D80', // supporting paragraph text
  ink500: '#898294', // secondary text / captions
  ink300: '#AAA2AF', // muted text, inactive tabs

  // Lines
  line: '#EBE5EE', // card borders
  lineSoft: '#F1EDF3', // dividers inside cards

  // Status
  mint100: '#E7F5ED',
  mint700: '#468A66',
  peach100: '#FDEBDD',
  peach700: '#B5662A',
  rose100: '#FBE3E6',
  rose700: '#B0435A',
} as const;

export const colors = {
  // Surfaces
  background: palette.blush25,
  backgroundCanvas: palette.mist100,
  surface: palette.white,
  surfaceTranslucent: 'rgba(255, 255, 255, 0.94)', // bottom nav
  surfaceMuted: palette.lavender50,
  surfaceTint: palette.lavender100,
  surfacePink: palette.pink100,
  surfacePinkSoft: palette.pink50,

  // Icon tiles
  iconTileLavender: palette.lavender50,
  iconTilePink: palette.pink100,

  // Brand
  primary: palette.purple500,
  primaryDark: palette.purple700,
  primarySoft: palette.lavender50,
  accent: palette.pink200,
  onPrimary: palette.white,
  logoLetter: '#7250C5',

  // Text
  text: palette.ink900,
  textHeading: palette.purple700,
  textTitle: palette.purple800,
  textRow: palette.ink700,
  textBody: palette.ink600,
  textSecondary: palette.ink500,
  textMuted: palette.ink300,
  textOnTint: palette.purple700,
  textEyebrow: palette.rose500,
  textLink: palette.purple500,

  // Lines
  border: palette.line,
  divider: palette.lineSoft,
  borderNav: 'rgba(232, 225, 236, 0.9)',

  // Controls
  toggleOn: palette.purple500,
  toggleOff: palette.line,
  toggleThumb: palette.white,
  pinDot: palette.lavender400,
  keypadText: palette.plum700,
  keypadMuted: '#7D6B89',

  // Status (soft pastels)
  success: palette.mint700,
  successSoft: palette.mint100,
  warning: palette.peach700,
  warningSoft: palette.peach100,
  danger: palette.rose700,
  dangerSoft: palette.rose100,
  info: palette.purple500,
  infoSoft: palette.pink100,

  // Overlays
  overlay: 'rgba(48, 41, 70, 0.35)',
  shadow: '#3F285D',
} as const;

/**
 * Gradient stops. `angle` is the CSS angle in degrees from the Figma file;
 * convert it to start/end points when you render with a gradient component.
 */
export const gradients = {
  hero: { colors: [palette.pink300, palette.lavender100], angle: 156 },
  logo: { colors: [palette.pink200, palette.lavender200], angle: 135 },
  keypad: { colors: ['#FBE8F2', '#F1E9FC'], angle: 145 },
  lockScreen: { colors: [palette.blush50, palette.white], angle: 180 },
  primary: { colors: [palette.purple500, palette.purple700], angle: 135 },
} as const;

/** Soft radial glows painted behind the app screens. */
export const backgroundGlows = {
  topLeft: 'rgba(230, 220, 250, 1)',
  bottomRight: 'rgba(247, 221, 234, 1)',
  lockTopRight: 'rgba(251, 230, 242, 0.55)',
} as const;

export type ColorName = keyof typeof colors;
