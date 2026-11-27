// Input: rounded text field with optional label, left icon and hint.
import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { colors, radius, spacing, textStyle } from '@/theme';

type InputProps = Omit<TextInputProps, 'style'> & {
  label?: string;
  hint?: string;
  leftIcon?: ReactNode;
  /** Soft pink fill used for text areas in Figma. */
  tinted?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Input({ label, hint, leftIcon, tinted, multiline, style, ...rest }: InputProps) {
  return (
    <View style={style}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.field, multiline && styles.multiline, tinted && styles.tinted]}>
        {leftIcon}
        <TextInput
          {...rest}
          multiline={multiline}
          accessibilityLabel={rest.accessibilityLabel ?? label ?? rest.placeholder}
          placeholderTextColor="rgba(137, 130, 148, 0.7)"
          style={[styles.input, multiline && styles.inputMultiline]}
        />
      </View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...textStyle('label'), color: '#63586C', marginBottom: spacing.sm, marginLeft: 2 },
  field: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  multiline: { minHeight: 130, alignItems: 'flex-start', paddingVertical: spacing.md },
  tinted: { backgroundColor: '#FDF9FC' },
  input: {
    flex: 1,
    ...textStyle('body'),
    color: colors.text,
    paddingVertical: spacing.sm,
    outlineStyle: 'none',
  } as object,
  inputMultiline: { minHeight: 104, textAlignVertical: 'top', paddingVertical: 0 },
  hint: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.md },
});
