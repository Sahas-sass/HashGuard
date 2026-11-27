// EmptyState: friendly message for lists with nothing in them yet.
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, textStyle } from '@/theme';

type EmptyStateProps = {
  title: string;
  body?: string;
  action?: ReactNode;
};

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.list,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#DCD3E6',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  title: { ...textStyle('bodyStrong'), color: colors.textHeading, textAlign: 'center' },
  body: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs },
  action: { marginTop: spacing.md },
});
