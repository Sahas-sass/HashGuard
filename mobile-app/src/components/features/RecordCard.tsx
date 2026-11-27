// RecordCard: card with an ID badge, status badge, title, meta line and a
// "View details" link. Used for evidence records and cases.
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ArrowRightSm from '../../../assets/icons/arrow-right-purple-sm.svg';
import { Card } from '@/components/ui/Card';
import { Chip, type ChipTone } from '@/components/ui/Chip';
import { isSample } from '@/data/demo';
import { colors, font, radius, spacing, textStyle } from '@/theme';

type RecordCardProps = {
  id: string;
  title: string;
  meta: string;
  status: { label: string; tone: ChipTone };
  onPress: () => void;
  linkLabel?: string;
};

export function RecordCard({ id, title, meta, status, onPress, linkLabel }: RecordCardProps) {
  const { t } = useTranslation();
  linkLabel ??= t('evidence.viewDetails');
  return (
    <Card rounded={radius.list} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.ids}>
          <Chip label={id} tone="lavender" style={styles.pill} />
          {isSample(id) ? <Chip label={t('common.sample')} tone="neutral" style={styles.pill} /> : null}
        </View>
        <Chip label={status.label} tone={status.tone} style={styles.pill} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.meta}>{meta}</Text>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('evidence.viewDetailsFor', { label: linkLabel, title, id })}
        style={styles.link}
        hitSlop={6}
      >
        <Text style={styles.linkText}>{linkLabel}</Text>
        <ArrowRightSm />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  ids: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, flexShrink: 1 },
  pill: { borderRadius: radius.pill },
  title: {
    fontFamily: font('regular'),
    fontSize: 18,
    lineHeight: 25,
    color: colors.textHeading,
    marginTop: spacing.md,
  },
  meta: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 2 },
  link: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  linkText: { ...textStyle('label'), color: colors.primary },
});
