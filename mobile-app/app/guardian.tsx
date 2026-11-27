// Parent / guardian guide. Not in Figma; uses the Resources styling.
// How a trusted adult can respond calmly when a young person asks for help.
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import SupportPeople from '../assets/icons/home-support-people.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Card } from '@/components/ui/Card';
import { GradientView } from '@/components/ui/GradientView';
import { colors, font, radius, spacing, textStyle } from '@/theme';

const TIP_COUNT = 5;

export default function GuardianScreen() {
  const { t } = useTranslation();
  const tips = Array.from({ length: TIP_COUNT }, (_, i) => ({ title: t(`guardian.t${i}.title`), body: t(`guardian.t${i}.body`) }));
  return (
    <ScrollScreen>
      <ScreenHeader title={t('guardian.title')} subtitle={t('guardian.subtitle')} onBack />

      <GradientView colors={['#F9DFEA', '#E5D8FB']} angle={163} style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.eyebrow}>{t('guardian.eyebrow')}</Text>
          <Text style={styles.heroTitle}>{t('guardian.heroTitle')}</Text>
        </View>
        <SupportPeople />
      </GradientView>

      <View style={styles.list}>
        {tips.map((tip, i) => (
          <Card key={tip.title} rounded={radius.list} style={styles.card}>
            <View style={styles.number}>
              <Text style={styles.numberText}>{i + 1}</Text>
            </View>
            <View style={styles.text}>
              <Text style={styles.title}>{tip.title}</Text>
              <Text style={styles.body}>{tip.body}</Text>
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
  heroTitle: { fontFamily: font('regular'), fontSize: 21, lineHeight: 29, color: colors.textHeading, marginTop: spacing.sm },
  list: { marginTop: spacing.lg, gap: spacing.sm + 2 },
  card: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg },
  number: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.iconTileLavender, alignItems: 'center', justifyContent: 'center' },
  numberText: { ...textStyle('label'), color: colors.primary },
  text: { flex: 1 },
  title: { ...textStyle('bodyStrong'), color: colors.text },
  body: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary, marginTop: 2 },
});
