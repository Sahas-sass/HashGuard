// Safety Plan (Figma: "Action 01"). A checklist of calm next steps.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import CheckPurple from '../../../assets/icons/check-purple.svg';
import HeroShield from '../../../assets/icons/evidence-hero-shield.svg';
import { ActionPlanHeader } from '@/components/features/ActionPlanHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { GradientView } from '@/components/ui/GradientView';
import { safetySteps } from '@/data/sampleCases';
import { colors, fontFamilyFor, radius, spacing, textStyle } from '@/theme';

export default function SafetyPlanScreen() {
  // First two steps start ticked, as in the Figma screen.
  const [done, setDone] = useState<Set<number>>(() => new Set([0, 1]));

  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <TabScreen>
      <ActionPlanHeader current="plan" />

      <View style={styles.intro}>
        <GradientView colors={['#F9DFEC', '#E3D6FB']} angle={135} style={styles.tile}>
          <HeroShield />
        </GradientView>
        <Text style={styles.title}>Your next steps</Text>
        <Text style={styles.body}>Choose what feels safe and appropriate. You are always in control.</Text>
      </View>

      <View style={styles.list}>
        {safetySteps.map((step, i) => {
          const checked = done.has(i);
          return (
            <Pressable
              key={step}
              onPress={() => toggle(i)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <View style={[styles.box, checked && styles.boxChecked]}>{checked ? <CheckPurple /> : null}</View>
              <Text style={styles.itemText}>{step}</Text>
            </Pressable>
          );
        })}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  intro: { alignItems: 'center', paddingTop: spacing.xxxl, paddingBottom: spacing.xl, paddingHorizontal: spacing.md },
  tile: { width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  title: {
    fontFamily: fontFamilyFor('en', 'regular'),
    fontSize: 24,
    lineHeight: 32,
    color: colors.textHeading,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  body: { ...textStyle('body'), fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs },

  list: { gap: spacing.sm + 2 },
  item: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: '#FAF7FC' },
  box: {
    width: 28,
    height: 28,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#D9CFDF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: '#EAE1FB', borderColor: '#EAE1FB' },
  itemText: { ...textStyle('bodyStrong'), color: colors.text, flex: 1 },
});
