// Quick Safety Check. Not in Figma; uses the Add Evidence styling.
// One question per screen, then calm guidance based on the answers.
// Answers travel in the URL (a1, a2, a3) and are never stored.
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ArrowRightPurple from '../../assets/icons/arrow-right-purple.svg';
import HeroShield from '../../assets/icons/evidence-hero-shield.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Card } from '@/components/ui/Card';
import { GradientView } from '@/components/ui/GradientView';
import { ListRow } from '@/components/ui/ListRow';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors, fontFamilyFor, radius, spacing, textStyle } from '@/theme';

type Answer = 'yes' | 'no' | 'unsure';

const questions = [
  'Has something private been shared, or threatened to be shared?',
  'Is someone asking you for something, like images, money or secrecy?',
  'Do you feel unsafe right now?',
] as const;

const answers: { value: Answer; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unsure', label: 'I’m not sure' },
];

export default function QuickCheckScreen() {
  const params = useLocalSearchParams<{ step: string; a1?: Answer; a2?: Answer; a3?: Answer }>();
  const step = params.step === 'result' ? questions.length + 1 : Math.max(1, Number(params.step) || 1);
  const given: Partial<Record<'a1' | 'a2' | 'a3', Answer>> = { a1: params.a1, a2: params.a2, a3: params.a3 };

  const choose = (a: Answer) => {
    const next = { ...given, [`a${step}`]: a };
    const nextStep = step < questions.length ? String(step + 1) : 'result';
    router.push({ pathname: '/quick-check/[step]', params: { step: nextStep, ...next } });
  };

  if (step > questions.length) {
    return <Result unsafe={given.a3 === 'yes'} pressured={given.a1 === 'yes' || given.a2 === 'yes'} />;
  }

  return (
    <ScrollScreen>
      <ScreenHeader title="Quick Safety Check" subtitle={`Question ${step} of ${questions.length}`} onBack />
      <View style={styles.progress}>
        <ProgressBar progress={step / (questions.length + 1)} />
      </View>

      <Text style={styles.question} accessibilityRole="header">
        {questions[step - 1]}
      </Text>

      <View style={styles.options}>
        {answers.map((a) => (
          <Pressable
            key={a.value}
            onPress={() => choose(a.value)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
          >
            <Text style={styles.optionText}>{a.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.note}>Your answers are not saved.</Text>
    </ScrollScreen>
  );
}

function Result({ unsafe, pressured }: { unsafe: boolean; pressured: boolean }) {
  const next: { title: string; subtitle: string; href: Href }[] = [
    { title: 'Preserve evidence', subtitle: 'Create a private record on this device', href: '/evidence/new' },
    { title: 'See your action plan', subtitle: 'Calm, practical next steps', href: '/action-plan' },
    { title: 'Talk to someone you trust', subtitle: 'Prepare a message', href: '/support' },
  ];

  return (
    <ScrollScreen>
      <ScreenHeader title="Quick Safety Check" subtitle="Your next steps" onBack={() => router.replace('/home')} />

      {unsafe ? (
        <View style={styles.urgent} accessibilityRole="alert">
          <Text style={styles.urgentTitle}>If you are in danger right now</Text>
          <Text style={styles.urgentBody}>
            Contact local emergency services, or go to a trusted adult nearby. Your safety comes first.
          </Text>
        </View>
      ) : null}

      <View style={styles.intro}>
        <GradientView colors={['#F9DFEC', '#E3D6FB']} angle={135} style={styles.tile}>
          <HeroShield />
        </GradientView>
        <Text style={styles.resultTitle}>This is not your fault.</Text>
        <Text style={styles.resultBody}>
          {pressured
            ? 'You do not have to reply or do what they ask. Keeping a private record and talking to someone you trust can help.'
            : 'It is okay to check in. Here are some steps you can take whenever you are ready.'}
        </Text>
      </View>

      <View style={styles.list}>
        {next.map((n) => (
          <Card key={n.title} rounded={radius.list} style={styles.card}>
            <ListRow
              title={n.title}
              subtitle={n.subtitle}
              right={<ArrowRightPurple />}
              onPress={() => router.push(n.href)}
            />
          </Card>
        ))}
      </View>
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  progress: { marginTop: spacing.md },
  question: {
    fontFamily: fontFamilyFor('en', 'regular'),
    fontSize: 23,
    lineHeight: 31,
    color: colors.textHeading,
    marginTop: spacing.xxl,
  },
  options: { marginTop: spacing.xl, gap: spacing.sm + 2 },
  option: {
    minHeight: 58,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionPressed: { borderColor: '#9B78DD', backgroundColor: '#FCF9FF' },
  optionText: { ...textStyle('bodyStrong'), color: '#564A63' },
  note: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.lg, textAlign: 'center' },

  urgent: { marginTop: spacing.lg, padding: spacing.lg, borderRadius: radius.md + 4, backgroundColor: colors.dangerSoft },
  urgentTitle: { ...textStyle('bodyStrong'), color: colors.danger },
  urgentBody: { ...textStyle('body'), fontSize: 14, color: colors.text, marginTop: 2 },
  intro: { alignItems: 'center', paddingTop: spacing.xl, paddingHorizontal: spacing.md },
  tile: { width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  resultTitle: {
    fontFamily: fontFamilyFor('en', 'regular'),
    fontSize: 24,
    lineHeight: 32,
    color: colors.textHeading,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  resultBody: { ...textStyle('body'), fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs },
  list: { marginTop: spacing.xl, gap: spacing.sm + 2 },
  card: { overflow: 'hidden' },
});
