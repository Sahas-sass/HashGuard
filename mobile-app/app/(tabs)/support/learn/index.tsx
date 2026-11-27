// Learning (Figma: "Support 03"). Short lessons about staying safe online.
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import ArrowRightInk from '../../../../assets/icons/arrow-right-ink.svg';
import BookIcon from '../../../../assets/icons/lesson-book.svg';
import { SupportHeader } from '@/components/features/SupportHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { GradientView } from '@/components/ui/GradientView';
import { lessons } from '@/data/lessons';
import { colors, font, radius, spacing, textStyle } from '@/theme';

export default function LearningScreen() {
  const { t } = useTranslation();
  return (
    <TabScreen>
      <SupportHeader current="learning" />

      <View style={styles.list}>
        {lessons.map((l) => (
          <Card
            key={l.id}
            rounded={radius.list}
            onPress={() => router.push(`/support/learn/${l.id}`)}
            accessibilityLabel={`${l.title}. ${l.summary} ${t('learn.minutes', { count: l.minutes })}`}
            style={styles.card}
          >
            <GradientView colors={['#F9E2EE', '#E5D9FB']} angle={131} style={styles.thumb}>
              <BookIcon />
            </GradientView>
            <View style={styles.text}>
              <Chip label={l.category.toUpperCase()} tone="lavender" style={styles.pill} />
              <Text style={styles.title}>{l.title}</Text>
              <Text style={styles.summary}>{l.summary}</Text>
              <Text style={styles.minutes}>{t('learn.minutes', { count: l.minutes })}</Text>
            </View>
            <ArrowRightInk />
          </Card>
        ))}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.lg, gap: spacing.md },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  thumb: { width: 64, height: 76, borderRadius: radius.md + 2, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  pill: { borderRadius: radius.pill },
  title: {
    fontFamily: font('regular'),
    fontSize: 16,
    lineHeight: 22,
    color: colors.textHeading,
    marginTop: spacing.sm,
  },
  summary: { ...textStyle('caption'), color: colors.textSecondary },
  minutes: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.sm },
});
