// ListRow: icon tile + title/subtitle + optional right-hand accessory.
// Use inside a ListGroup for the grouped card look from Figma.
import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadows, spacing, textStyle } from '@/theme';
import { IconTile, type IconTileTone } from './IconTile';

type ListRowProps = {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  iconTone?: IconTileTone;
  /** Right side: an arrow, a Toggle, a Chip… */
  right?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function ListRow({ title, subtitle, icon, iconTone = 'pink', right, onPress, accessibilityLabel }: ListRowProps) {
  const content = (
    <>
      {icon ? (
        <IconTile tone={iconTone} size={42} rounded={radius.sm + 2}>
          {icon}
        </IconTile>
      ) : null}
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

/** A white card that stacks rows with thin dividers between them. */
export function ListGroup({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <View style={[styles.group, style]}>
      {items.map((child, i) => (
        <Fragment key={i}>
          {i > 0 && <View style={styles.divider} />}
          {child}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  pressed: { backgroundColor: '#FAF7FC' },
  text: { flex: 1 },
  title: { ...textStyle('bodyStrong'), color: colors.textRow },
  subtitle: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 1 },
  group: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.group + 3,
    overflow: 'hidden',
    ...shadows.card,
  },
  divider: { height: 1, backgroundColor: colors.divider, marginHorizontal: spacing.md },
});
