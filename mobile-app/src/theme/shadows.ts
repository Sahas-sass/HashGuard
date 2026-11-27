// Shadows from the Figma file. Prefer thin borders; use these only to lift
// key surfaces. `elevation` is the Android approximation.
import type { ViewStyle } from 'react-native';

export const shadows = {
  none: {},
  /** Action cards and list cards: 0 5 8 rgba(63,40,93,0.04). */
  card: {
    shadowColor: '#3F285D',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 1,
  },
  /** Hero card: 0 12 24 rgba(81,52,128,0.09). */
  hero: {
    shadowColor: '#513480',
    shadowOpacity: 0.09,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 3,
  },
  /** PIN card / large panels: 0 14 30 rgba(65,39,94,0.07). */
  sheet: {
    shadowColor: '#41275E',
    shadowOpacity: 0.07,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 14 },
    elevation: 3,
  },
  /** Floating bottom nav: 0 10 25 rgba(57,35,88,0.13). */
  floating: {
    shadowColor: '#392358',
    shadowOpacity: 0.13,
    shadowRadius: 25,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  /** Active tab icon glow: 0 5 5.5 rgba(104,67,188,0.33). */
  activeTab: {
    shadowColor: '#6843BC',
    shadowOpacity: 0.33,
    shadowRadius: 5.5,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
} as const satisfies Record<string, ViewStyle>;

export type ShadowName = keyof typeof shadows;
