// Onboarding 1: welcome. Not in Figma; uses the lock-screen hero styling.
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import ArrowRightWhite from '../../assets/icons/arrow-right-white.svg';
import ShieldIcon from '../../assets/icons/lock-shield.svg';
import { Screen } from '@/components/layout/Screen';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { GradientView } from '@/components/ui/GradientView';
import { colors, screenPadding, spacing, textStyle } from '@/theme';

const points = [
  'Keep private records on this device only',
  'Get calm, step-by-step guidance',
  'Reach people you trust, when you choose',
];

export default function WelcomeScreen() {
  return (
    <Screen background="lock" style={styles.screen}>
      <View style={styles.header}>
        <BrandMark size={36} />
      </View>

      <View style={styles.center}>
        <View style={styles.illustration}>
          <GradientView colors={['#F7D8EB', '#E5D8FF']} angle={141} style={styles.blob} />
          <ShieldIcon style={styles.icon} />
        </View>
        <Text style={styles.eyebrow}>Welcome</Text>
        <Text style={styles.title} accessibilityRole="header">
          This is not your fault.
        </Text>
        <Text style={styles.subtitle}>HashGuard is a private space to help you feel safer online.</Text>

        <View style={styles.points}>
          {points.map((p) => (
            <View key={p} style={styles.point}>
              <View style={styles.bullet} />
              <Text style={styles.pointText}>{p}</Text>
            </View>
          ))}
        </View>
      </View>

      <Button
        variant="cta"
        label="Get started"
        iconRight={<ArrowRightWhite />}
        fullWidth
        onPress={() => router.push('/language')}
        style={styles.cta}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: screenPadding },
  header: { height: 60, justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  illustration: { width: 132, height: 105, alignItems: 'center', justifyContent: 'center' },
  blob: { position: 'absolute', width: 105, height: 85, borderBottomRightRadius: 55, transform: [{ rotate: '-7deg' }] },
  icon: { position: 'absolute', left: 29, top: 15.5 },
  eyebrow: { ...textStyle('overline'), color: '#A3629A', marginTop: spacing.lg },
  title: { ...textStyle('display'), color: '#493685', textAlign: 'center', marginTop: spacing.xs },
  subtitle: { ...textStyle('body'), color: '#978E9C', textAlign: 'center', marginTop: spacing.xs, maxWidth: 320 },
  points: { marginTop: spacing.xl, gap: spacing.md, alignSelf: 'stretch' },
  point: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bullet: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  pointText: { ...textStyle('body'), color: colors.textRow, flex: 1 },
  cta: { marginBottom: spacing.lg },
});
