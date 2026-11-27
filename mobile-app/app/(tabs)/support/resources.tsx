// Resources (Figma: "Support 02"): Sri Lankan helplines with tap-to-call,
// then short guides. Tap a guide to read it.
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ArrowRightDark from '../../../assets/icons/arrow-right-dark.svg';
import ResourceShield from '../../../assets/icons/resource-shield.svg';
import { HelplineCard } from '@/components/features/HelplineCard';
import { SupportHeader } from '@/components/features/SupportHeader';
import { SectionTitle } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Card } from '@/components/ui/Card';
import { IconTile } from '@/components/ui/IconTile';
import { ListRow } from '@/components/ui/ListRow';
import { helplines, HELPLINES_CHECKED } from '@/data/helplines';
import { resources } from '@/data/resources';
import { formatDate } from '@/utils/format';
import { colors, radius, spacing, textStyle } from '@/theme';

export default function ResourcesScreen() {
  const { t } = useTranslation();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <TabScreen>
      <SupportHeader current="resources" />

      <SectionTitle title={t('helplines.title')} />
      <View style={styles.urgent}>
        <Text style={styles.urgentText}>{t('helplines.urgent')}</Text>
      </View>
      <View style={styles.list}>
        {helplines.map((h) => (
          <HelplineCard key={h.id} helpline={h} />
        ))}
      </View>
      <Text style={styles.checked}>{t('helplines.checked', { date: formatDate(new Date(HELPLINES_CHECKED).getTime()) })}</Text>

      <SectionTitle title={t('helplines.guides')} />
      <Card rounded={radius.list} style={[styles.card, styles.guardian]}>
        <ListRow
          title={t('helplines.guardianLink')}
          subtitle={t('helplines.guardianLinkSub')}
          icon={<ResourceShield />}
          iconTone="lavender"
          right={<ArrowRightDark />}
          onPress={() => router.push('/guardian')}
        />
      </Card>
      <View style={styles.list}>
        {resources.map((r) => {
          const expanded = open === r.id;
          return (
            <Card key={r.id} rounded={radius.list} style={styles.card}>
              <Pressable
                onPress={() => setOpen(expanded ? null : r.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                style={styles.row}
              >
                <IconTile tone="pink" size={42} rounded={radius.sm + 2}>
                  <ResourceShield />
                </IconTile>
                <Text style={styles.title}>{r.title}</Text>
                <View style={expanded && styles.arrowOpen}>
                  <ArrowRightDark />
                </View>
              </Pressable>
              {expanded ? <Text style={styles.body}>{r.body}</Text> : null}
            </Card>
          );
        })}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  urgent: { padding: spacing.md + 2, borderRadius: radius.md + 4, backgroundColor: colors.dangerSoft, marginBottom: spacing.md },
  urgentText: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.danger },
  list: { gap: spacing.sm + 2 },
  checked: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.md },
  card: { overflow: 'hidden' },
  guardian: { marginBottom: spacing.sm + 2 },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  title: { ...textStyle('bodyStrong'), color: '#50465D', flex: 1 },
  arrowOpen: { transform: [{ rotate: '90deg' }] },
  body: {
    ...textStyle('body'),
    fontSize: 14,
    color: colors.textBody,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});
