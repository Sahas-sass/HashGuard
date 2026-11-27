// Parent / guardian guide. Not in Figma; uses the Resources styling.
// How a trusted adult can respond calmly when a young person asks for help.
import { StyleSheet, Text, View } from 'react-native';

import SupportPeople from '../assets/icons/home-support-people.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Card } from '@/components/ui/Card';
import { GradientView } from '@/components/ui/GradientView';
import { colors, fontFamilyFor, radius, spacing, textStyle } from '@/theme';

const tips = [
  { title: 'Stay calm and listen', body: 'Thank them for telling you. How you react first matters most.' },
  { title: 'Make it clear it is not their fault', body: 'Avoid blame, even if rules were broken. Focus on their safety.' },
  { title: 'Do not engage with the other person', body: 'Do not reply, pay, or make threats back. Help them keep a private record instead.' },
  { title: 'Decide next steps together', body: 'Agree on reporting or getting further support. Let them keep as much control as possible.' },
  { title: 'Get help if anyone is in danger', body: 'Contact local emergency or child-protection services.' },
];

export default function GuardianScreen() {
  return (
    <ScrollScreen>
      <ScreenHeader title="For trusted adults" subtitle="How to help a young person" onBack />

      <GradientView colors={['#F9DFEA', '#E5D8FB']} angle={163} style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.eyebrow}>You were trusted</Text>
          <Text style={styles.heroTitle}>Someone chose you to help them.</Text>
        </View>
        <SupportPeople />
      </GradientView>

      <View style={styles.list}>
        {tips.map((t, i) => (
          <Card key={t.title} rounded={radius.list} style={styles.card}>
            <View style={styles.number}>
              <Text style={styles.numberText}>{i + 1}</Text>
            </View>
            <View style={styles.text}>
              <Text style={styles.title}>{t.title}</Text>
              <Text style={styles.body}>{t.body}</Text>
            </View>
          </Card>
        ))}
      </View>
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: spacing.lg, borderRadius: radius.nav, padding: spacing.xl, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heroText: { flex: 1 },
  eyebrow: { ...textStyle('overline'), color: colors.textEyebrow },
  heroTitle: { fontFamily: fontFamilyFor('en', 'regular'), fontSize: 21, lineHeight: 29, color: colors.textHeading, marginTop: spacing.sm },
  list: { marginTop: spacing.lg, gap: spacing.sm + 2 },
  card: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg },
  number: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.iconTileLavender, alignItems: 'center', justifyContent: 'center' },
  numberText: { ...textStyle('label'), color: colors.primary },
  text: { flex: 1 },
  title: { ...textStyle('bodyStrong'), color: colors.text },
  body: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary, marginTop: 2 },
});
