// Card: white rounded surface with a thin border and soft shadow.
// Pass `onPress` to make the whole card a button.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadows } from '@/theme';

type CardProps = {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Corner radius; defaults to the action-card radius. */
  rounded?: number;
};

export function Card({ children, onPress, accessibilityLabel, style, rounded = radius.card }: CardProps) {
  const base = [styles.card, { borderRadius: rounded }, style];

  if (!onPress) return <View style={base}>{children}</View>;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [base, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
