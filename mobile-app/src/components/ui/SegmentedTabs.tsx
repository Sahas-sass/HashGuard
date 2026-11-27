// SegmentedTabs: two-or-more option switch on a lavender track
// (Figma: "Evidence Vault | Timeline").
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, textStyle } from '@/theme';

type SegmentedTabsProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedTabs<T extends string>({ options, value, onChange }: SegmentedTabsProps<T>) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.md + 2,
    backgroundColor: '#F5F0F8',
  },
  option: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tile,
  },
  optionSelected: {
    backgroundColor: colors.surface,
    boxShadow: '0px 3px 4.5px rgba(65, 39, 94, 0.08)',
  },
  label: { ...textStyle('label'), color: '#8C8496' },
  labelSelected: { color: colors.primary },
});
