// Knowledge check for a lesson. Not in Figma; uses the Add Evidence
// option styling.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { lessons } from '@/data/lessons';
import { colors, font, radius, spacing, textStyle } from '@/theme';

export default function QuizScreen() {
  const { t } = useTranslation();
  const { lessonId } = useLocalSearchParams<{ lessonId?: string }>();
  const lesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  const { quiz } = lesson;
  const [choice, setChoice] = useState<number | null>(null);
  const answered = choice !== null;
  const correct = choice === quiz.answer;

  return (
    <TabScreen>
      <ScreenHeader title={t('learn.quizTitle')} subtitle={lesson.title} onBack />

      <Text style={styles.question} accessibilityRole="header">
        {quiz.question}
      </Text>

      <View style={styles.options} accessibilityRole="radiogroup">
        {quiz.options.map((o, i) => {
          const selected = choice === i;
          const showRight = answered && i === quiz.answer;
          const showWrong = selected && !correct;
          return (
            <Pressable
              key={o}
              onPress={() => setChoice(i)}
              disabled={answered}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled: answered }}
              style={[styles.option, showRight && styles.optionRight, showWrong && styles.optionWrong]}
            >
              <Text style={styles.optionText}>{o}</Text>
            </Pressable>
          );
        })}
      </View>

      {answered ? (
        <View style={[styles.feedback, correct ? styles.feedbackRight : styles.feedbackWrong]} accessibilityLiveRegion="polite">
          <Text style={[styles.feedbackTitle, { color: correct ? colors.success : colors.warning }]}>
            {correct ? t('learn.right') : t('learn.wrong')}
          </Text>
          <Text style={styles.feedbackBody}>{quiz.explanation}</Text>
        </View>
      ) : null}

      {answered ? (
        <Button variant="cta" label={t('learn.back')} fullWidth onPress={() => router.replace('/support/learn')} style={styles.cta} />
      ) : null}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  question: {
    fontFamily: font('regular'),
    fontSize: 21,
    lineHeight: 29,
    color: colors.textHeading,
    marginTop: spacing.xl,
  },
  options: { marginTop: spacing.lg, gap: spacing.sm + 2 },
  option: {
    minHeight: 58,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionRight: { borderColor: colors.success, backgroundColor: colors.successSoft },
  optionWrong: { borderColor: colors.warning, backgroundColor: colors.warningSoft },
  optionText: { ...textStyle('body'), color: '#564A63' },
  feedback: { marginTop: spacing.lg, padding: spacing.lg, borderRadius: radius.md + 2 },
  feedbackRight: { backgroundColor: colors.successSoft },
  feedbackWrong: { backgroundColor: colors.warningSoft },
  feedbackTitle: { ...textStyle('bodyStrong') },
  feedbackBody: { ...textStyle('body'), fontSize: 14, color: colors.textBody, marginTop: 2 },
  cta: { marginTop: spacing.xl },
});
