// Screen: root container for every screen. Paints the themed background
// and keeps content inside the safe area.
import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { ScreenBackground, type ScreenBackgroundVariant } from './ScreenBackground';

type ScreenProps = {
  children: ReactNode;
  background?: ScreenBackgroundVariant;
  edges?: Edge[];
  style?: ViewStyle;
};

export function Screen({
  children,
  background = 'plain',
  edges = ['top', 'bottom'],
  style,
}: ScreenProps) {
  return (
    <View style={styles.root}>
      <ScreenBackground variant={background} />
      <SafeAreaView edges={edges} style={[styles.content, style]}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
});
