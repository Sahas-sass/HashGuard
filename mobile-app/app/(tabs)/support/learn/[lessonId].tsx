// Lesson reader. Not in Figma; uses the Learning card styling.
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import BookIcon from '../../../../assets/icons/lesson-book.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { GradientView } from '@/components/ui/GradientView';
import { lessons } from '@/data/lessons';
import { colors, radius, spacing, textStyle } from '@/theme';

export default function LessonScreen() {
  const { t } = useTranslation();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const lesson = lessons.find((l) => l.id === lessonId);

  if (!lesson) {
    return (
      <TabScreen>
        <ScreenHeader title={t('learn.notFound')} onBack />
      </TabScreen>
    );
  }

  return (
    <TabScreen>
      <ScreenHeader title={lesson.title} subtitle={t('learn.minutes', { count: lesson.minutes })} onBack />

      <GradientView colors={['#F9E2EE', '#E5D9FB']} angle={131} style={styles.banner}>
        <BookIcon />
        <Chip label={lesson.category.toUpperCase()} tone="lavender" style={styles.pill} />
      </GradientView>

      <View style={styles.body}>
        {lesson.paragraphs.map((p) => (
          <Text key={p} style={styles.paragraph}>
            {p}
          </Text>
        ))}
      </View>

      <Button
        variant="cta"
        label={t('learn.checkCta')}
        fullWidth
        onPress={() => router.push({ pathname: '/support/learn/quiz', params: { lessonId: lesson.id } })}
        style={styles.cta}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginTop: spacing.lg,
    height: 120,
    borderRadius: radius.hero,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  pill: { borderRadius: radius.pill, alignSelf: 'center' },
  body: { marginTop: spacing.xl, gap: spacing.md },
  paragraph: { ...textStyle('body'), fontSize: 16, lineHeight: 25, color: colors.textBody },
  cta: { marginTop: spacing.xl },
});
