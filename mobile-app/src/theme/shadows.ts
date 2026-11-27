// Subtle shadows. Prefer thin borders; use these only to lift key surfaces.
import type { ViewStyle } from 'react-native';
import { colors } from './colors';

export const shadows = {
  none: {},
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  floating: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const satisfies Record<string, ViewStyle>;

export type ShadowName = keyof typeof shadows;
