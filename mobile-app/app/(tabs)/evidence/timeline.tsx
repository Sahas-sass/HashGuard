// Evidence Timeline (Figma: "Evidance 05"). Chronological activity with
// category filters.
import { useMemo, useState, type FC } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import ClockIcon from '../../../assets/icons/timeline-clock.svg';
import EvidenceIcon from '../../../assets/icons/timeline-evidence.svg';
import ReportIcon from '../../../assets/icons/timeline-report.svg';
import { EvidenceHeader } from '@/components/features/EvidenceHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { FilterPills } from '@/components/ui/FilterPills';
import { IconTile } from '@/components/ui/IconTile';
import {
  timelineCategoryLabel,
} from '@/data/sampleEvidence';
import { EmptyState } from '@/components/layout/EmptyState';
import { useDataStore } from '@/store/useDataStore';
import type { TimelineCategory } from '@/types';
import { formatWhen } from '@/utils/format';
import { colors, spacing, textStyle } from '@/theme';

type Filter = 'all' | TimelineCategory;

const filters = [
  { value: 'all', label: 'evidence.timelineAll' },
  { value: 'evidence', label: 'evidence.timelineEvidence' },
  { value: 'reports', label: 'evidence.timelineReports' },
  { value: 'updates', label: 'evidence.timelineUpdates' },
] as const;

const icons: Record<TimelineCategory, FC<SvgProps>> = {
  evidence: EvidenceIcon,
  reports: ReportIcon,
  updates: ClockIcon,
};

export default function EvidenceTimelineScreen() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<Filter>('all');
  const timeline = useDataStore((s) => s.timeline);
  const events = useMemo(
    () => (filter === 'all' ? timeline : timeline.filter((e) => e.category === filter)),
    [filter, timeline],
  );

  return (
    <TabScreen>
      <EvidenceHeader current="timeline" />

      <View style={styles.filters}>
        <FilterPills options={filters.map((f) => ({ ...f, label: t(f.label) }))} value={filter} onChange={setFilter} />
      </View>

      <View style={styles.timeline}>
        {events.length === 0 ? (
          <EmptyState title={t('evidence.timelineEmptyTitle')} body={t('evidence.timelineEmptyBody')} />
        ) : null}
        {events.map((e) => {
          const Icon = icons[e.category];
          return (
            <View key={e.id} style={styles.item}>
              <View style={styles.rail}>
                <IconTile tone="lavender" size={40} rounded={13} style={styles.tile}>
                  <Icon />
                </IconTile>
                <View style={styles.line} />
              </View>
              <View style={styles.body}>
                <Text style={styles.title}>{t(`events.${e.title}`, { defaultValue: e.title })}</Text>
                <Text style={styles.meta}>
                  {formatWhen(e.createdAt)} · {timelineCategoryLabel[e.category]}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  filters: { marginTop: spacing.lg },
  timeline: { marginTop: spacing.xl },
  item: { flexDirection: 'row', minHeight: 76 },
  rail: { width: 40, alignItems: 'center' },
  tile: { backgroundColor: '#F3EAFB' },
  line: { flex: 1, width: 1, backgroundColor: '#E7DEEF' },
  body: { flex: 1, paddingLeft: spacing.lg, paddingTop: spacing.xs },
  title: { ...textStyle('bodyStrong'), color: colors.text },
  meta: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 2 },
});
