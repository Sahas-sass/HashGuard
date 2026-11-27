// Button: pill-shaped button. `primary` is solid purple, `secondary` is a
// white outlined pill, `soft` is lavender, `ghost` is a text link.
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, minTouchTarget, radius, spacing, textStyle } from '@/theme';
import { GradientView } from './GradientView';

const ctaGradient = ['#7956CC', '#5B36B2'] as const;

const variants = {
  /** Large gradient call-to-action with a purple glow. */
  cta: { bg: 'transparent', fg: colors.onPrimary, border: 'transparent' },
  primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
  secondary: { bg: colors.surface, fg: colors.primary, border: '#D9CCEF' },
  soft: { bg: colors.iconTileLavender, fg: colors.primary, border: colors.iconTileLavender },
  danger: { bg: colors.dangerSoft, fg: colors.danger, border: colors.dangerSoft },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
} as const;

export type ButtonVariant = keyof typeof variants;

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  /** Icon shown before the label. */
  icon?: ReactNode;
  /** Icon shown after the label. */
  iconRight?: ReactNode;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  fullWidth,
  disabled,
  loading,
  accessibilityHint,
  style,
}: ButtonProps) {
  const v = variants[variant];
  const small = size === 'sm';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading }}
      style={({ pressed }) => [
        styles.base,
        small ? styles.sm : styles.md,
        { backgroundColor: v.bg, borderColor: v.border },
        fullWidth && styles.fullWidth,
        pressed && styles.pressed,
        variant === 'cta' && styles.cta,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {variant === 'cta' ? (
        <GradientView colors={ctaGradient} angle={170} style={[StyleSheet.absoluteFill, styles.ctaFill]} />
      ) : null}
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[small ? styles.labelSm : styles.label, { color: v.fg }]}>{label}</Text>
          {iconRight}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  md: { minHeight: minTouchTarget, paddingHorizontal: spacing.xl },
  sm: { minHeight: 40, paddingHorizontal: spacing.lg },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: textStyle('button'),
  labelSm: textStyle('label'),
  cta: { minHeight: 52, boxShadow: '0px 7px 15px rgba(91, 54, 176, 0.22)' },
  ctaFill: { borderRadius: radius.pill },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
});
