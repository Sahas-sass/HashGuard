// ScrollScreen: scrolling screen outside the tab section (no tab bar).
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { screenPadding, spacing } from '@/theme';
import { Screen } from './Screen';
import type { ScreenBackgroundVariant } from './ScreenBackground';

type ScrollScreenProps = {
  children: ReactNode;
  background?: ScreenBackgroundVariant;
  contentStyle?: StyleProp<ViewStyle>;
};

export function ScrollScreen({ children, background = 'plain', contentStyle }: ScrollScreenProps) {
  return (
    <Screen background={background}>
      <ScrollView
        contentContainerStyle={[styles.content, contentStyle]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: screenPadding, paddingTop: spacing.sm, paddingBottom: spacing.huge },
});
