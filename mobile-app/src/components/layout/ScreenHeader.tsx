// ScreenHeader: large screen title with an optional subtitle, back button
// and right-hand action. Also exports SectionTitle for in-page headings.
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import BackIcon from '../../../assets/icons/back.svg';
import { colors, spacing, textStyle } from '@/theme';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  /** Shows a back chevron; pass a handler or `true` for router.back(). */
  onBack?: (() => void) | true;
  /** Custom element on the left of the title (replaces back button). */
  left?: ReactNode;
  right?: ReactNode;
};

export function ScreenHeader({ title, subtitle, onBack, left, right }: ScreenHeaderProps) {
  const back = onBack === true ? () => router.back() : onBack;
  const { t } = useTranslation();

  return (
    <View style={styles.header}>
      {left ??
        (back ? (
          <Pressable
            onPress={back}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel={t('common.goBack')}
            hitSlop={8}
          >
            <BackIcon />
          </Pressable>
        ) : null)}
      <View style={styles.titles}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

type SectionTitleProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionTitle({ title, actionLabel, onAction }: SectionTitleProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8} style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.sm,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { flex: 1 },
  title: { ...textStyle('title'), color: colors.textHeading },
  subtitle: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 2 },

  section: {
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { ...textStyle('heading'), color: colors.textHeading, flexShrink: 1 },
  sectionAction: { paddingVertical: spacing.xs, paddingLeft: spacing.sm },
  sectionActionText: { ...textStyle('label'), color: colors.textLink },
});
