// TabScreen: scrolling screen for the tab section. Leaves room at the
// bottom for the floating tab bar.
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bottomNav, screenPadding, spacing } from '@/theme';
import { Screen } from './Screen';

type TabScreenProps = {
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

export function TabScreen({ children, contentStyle }: TabScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomSpace = bottomNav.height + bottomNav.inset + Math.max(insets.bottom, bottomNav.inset) + spacing.xl;

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomSpace }, contentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
  },
});
