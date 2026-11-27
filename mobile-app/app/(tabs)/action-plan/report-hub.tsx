// Reporting hub (Figma: "Action 02"). Ways to prepare a report.
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import ArrowRightPurple from '../../../assets/icons/arrow-right-purple.svg';
import ReportDoc from '../../../assets/icons/report-doc.svg';
import { ActionPlanHeader } from '@/components/features/ActionPlanHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { colors, radius, spacing, textStyle } from '@/theme';

const options: { title: string; description: string; href: Href }[] = [
  {
    title: 'plan.hubPlatform',
    description: 'plan.hubPlatformSub',
    href: '/action-plan/complaint-pack',
  },
  {
    title: 'plan.hubLocal',
    description: 'plan.hubLocalSub',
    href: '/support/resources',
  },
  {
    title: 'plan.hubFormal',
    description: 'plan.hubFormalSub',
    href: '/action-plan/complaint-pack',
  },
];

export default function ReportHubScreen() {
  const { t } = useTranslation();
  return (
    <TabScreen>
      <ActionPlanHeader current="reporting" />

      <View style={styles.notice}>
        <Text style={styles.noticeText}>{t('pack.notice')}</Text>
      </View>

      <View style={styles.list}>
        {options.map((o) => (
          <Card key={o.title} rounded={radius.list} style={styles.card}>
            <ListRow
              title={t(o.title)}
              subtitle={t(o.description)}
              icon={<ReportDoc />}
              iconTone="pink"
              right={<ArrowRightPurple />}
              onPress={() => router.push(o.href)}
            />
          </Card>
        ))}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  notice: {
    marginTop: spacing.lg,
    padding: spacing.md + 2,
    borderRadius: radius.md + 4,
    backgroundColor: '#F2EBFF',
  },
  noticeText: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.primary },
  list: { marginTop: spacing.md, gap: spacing.sm + 2 },
  card: { overflow: 'hidden' },
});
