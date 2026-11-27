// Chip: small status badge ("Secured", "Complete", "In progress").
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, textStyle } from '@/theme';

const tones = {
  brand: { bg: colors.iconTilePink, fg: colors.primary },
  lavender: { bg: colors.iconTileLavender, fg: colors.primary },
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  neutral: { bg: '#F3F0F5', fg: colors.textSecondary },
} as const;

export type ChipTone = keyof typeof tones;

type ChipProps = {
  label: string;
  tone?: ChipTone;
  style?: StyleProp<ViewStyle>;
};

export function Chip({ label, tone = 'brand', style }: ChipProps) {
  const t = tones[tone];
  return (
    <View style={[styles.chip, { backgroundColor: t.bg }, style]}>
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.tile,
  },
  text: textStyle('badge'),
});
