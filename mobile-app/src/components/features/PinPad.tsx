// PinPad: PIN dots and round gradient keypad (Figma: "Pin Code").
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GradientView } from '@/components/ui/GradientView';
import { colors, font, gradients, textStyle } from '@/theme';

export const PIN_LENGTH = 4;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'] as const;
const KEY = 64;

type PinPadProps = {
  value: string;
  onChange: (value: string) => void;
  /** Ignore key presses (e.g. during a lockout). */
  disabled?: boolean;
};

export function PinPad({ value, onChange, disabled }: PinPadProps) {
  const { t } = useTranslation();
  const press = (key: (typeof KEYS)[number]) => {
    if (disabled) return;
    if (key === 'delete') onChange(value.slice(0, -1));
    else if (key && value.length < PIN_LENGTH) onChange(value + key);
  };

  return (
    <View style={styles.root}>
      <View style={styles.dots} accessibilityLabel={t('pinpad.digitsEntered', { count: value.length, total: PIN_LENGTH })}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <View key={i} style={[styles.dot, i < value.length && styles.dotFilled]} />
        ))}
      </View>

      <View style={[styles.keypad, disabled && styles.disabled]}>
        {KEYS.map((key, i) =>
          key === '' ? (
            <View key={i} style={styles.keySlot} />
          ) : (
            <View key={i} style={styles.keySlot}>
              <Pressable
                onPress={() => press(key)}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={key === 'delete' ? t('pinpad.delete') : t('pinpad.enter', { digit: key })}
                style={({ pressed }) => [styles.keyPress, pressed && styles.keyPressed]}
              >
                {key === 'delete' ? (
                  <View style={styles.key}>
                    <Text style={styles.deleteText}>⌫</Text>
                  </View>
                ) : (
                  <GradientView colors={gradients.keypad.colors} angle={gradients.keypad.angle} style={styles.key}>
                    <Text style={styles.keyText}>{key}</Text>
                  </GradientView>
                )}
              </Pressable>
            </View>
          ),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 18, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: colors.pinDot },
  dotFilled: { backgroundColor: colors.primary, borderColor: colors.primary },
  keypad: { width: KEY * 3 + 44 * 2, flexDirection: 'row', flexWrap: 'wrap', columnGap: 44, rowGap: 12 },
  keySlot: { width: KEY, height: KEY },
  disabled: { opacity: 0.4 },
  keyPress: { borderRadius: KEY / 2 },
  keyPressed: { opacity: 0.6, transform: [{ scale: 0.96 }] },
  key: { width: KEY, height: KEY, borderRadius: KEY / 2, alignItems: 'center', justifyContent: 'center' },
  keyText: { ...textStyle('keypad'), color: colors.keypadText },
  deleteText: { fontFamily: font('semibold'), fontSize: 24, color: colors.keypadMuted },
});
