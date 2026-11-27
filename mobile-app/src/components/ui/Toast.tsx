// Toast: dark rounded message that floats above the bottom of the screen.
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CheckWhite from '../../../assets/icons/check-white.svg';
import { radius, spacing, textStyle } from '@/theme';

type ToastProps = {
  message: string | null;
  /** Called when the toast has finished showing. */
  onHide: () => void;
  duration?: number;
};

export function Toast({ message, onHide, duration = 2600 }: ToastProps) {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!message) return;
    Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(onHide);
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onHide, opacity]);

  if (!message) return null;

  return (
    <Animated.View
      style={[styles.toast, { bottom: insets.bottom + spacing.xxl, opacity }]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <CheckWhite />
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    borderRadius: radius.md + 2,
    backgroundColor: '#312743',
    boxShadow: '0px 10px 12.5px rgba(50, 36, 73, 0.33)',
  },
  text: { ...textStyle('caption'), fontSize: 13, color: '#FFFFFF', flex: 1 },
});
