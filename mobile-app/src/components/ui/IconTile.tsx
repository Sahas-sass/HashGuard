// IconTile: a soft rounded square that holds an icon.
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '@/theme';

const tones = {
  lavender: colors.iconTileLavender,
  pink: colors.iconTilePink,
  white: colors.surface,
  primary: colors.primary,
} as const;

export type IconTileTone = keyof typeof tones;

type IconTileProps = {
  children: ReactNode;
  tone?: IconTileTone;
  size?: number;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
};

export function IconTile({ children, tone = 'lavender', size = 40, rounded = radius.md, style }: IconTileProps) {
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: rounded, backgroundColor: tones[tone] },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
