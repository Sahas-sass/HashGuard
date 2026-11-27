// Onboarding 3: optional 4-digit PIN. Not in Figma; reuses the lock-screen
// keypad. Enter the PIN, then enter it again to confirm.
// Frontend prototype: the PIN is not saved yet (comes with the auth store).
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PinPad, PIN_LENGTH } from '@/components/features/PinPad';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Button } from '@/components/ui/Button';
import { colors, radius, shadows, spacing, textStyle } from '@/theme';

export default function SetPinScreen() {
  const [first, setFirst] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pin.length !== PIN_LENGTH) return;
    const timer = setTimeout(() => {
      if (first === null) {
        setFirst(pin);
        setPin('');
      } else if (pin === first) {
        router.replace('/home');
      } else {
        setError('The PINs did not match. Please try again.');
        setFirst(null);
        setPin('');
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [pin, first]);

  return (
    <ScrollScreen background="lock">
      <ScreenHeader
        title={first === null ? 'Create a PIN' : 'Confirm your PIN'}
        subtitle="Keeps the app private on this phone"
        onBack
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          {first === null ? 'Choose a 4-digit PIN' : 'Enter the same PIN again'}
        </Text>
        <PinPad
          value={pin}
          onChange={(v) => {
            setError(null);
            setPin(v);
          }}
        />
        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>

      <Button label="Skip for now" variant="ghost" onPress={() => router.replace('/home')} style={styles.skip} />
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.sheet,
    borderWidth: 1,
    borderColor: '#E8E0EB',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    alignItems: 'center',
    ...shadows.sheet,
  },
  cardTitle: { ...textStyle('bodyStrong'), color: '#5E546B', textAlign: 'center' },
  error: { ...textStyle('caption'), fontSize: 13, color: colors.danger, marginTop: spacing.md, textAlign: 'center' },
  skip: { alignSelf: 'center', marginTop: spacing.lg },
});
