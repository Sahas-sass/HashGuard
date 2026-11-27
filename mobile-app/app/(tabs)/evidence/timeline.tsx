// Evidence Timeline (Figma: "Evidance 05"). Chronological activity with
// category filters.
import { useMemo, useState, type FC } from 'react';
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
  sampleTimeline,
  timelineCategoryLabel,
  type TimelineCategory,
} from '@/data/sampleEvidence';
import { colors, spacing, textStyle } from '@/theme';

type Filter = 'all' | TimelineCategory;

const filters = [
  { value: 'all', label: 'All' },
  { value: 'evidence', label: 'Evidence' },
  { value: 'reports', label: 'Reports' },
  { value: 'updates', label: 'Updates' },
] as const;

const icons: Record<TimelineCategory, FC<SvgProps>> = {
  evidence: EvidenceIcon,
  reports: ReportIcon,
  updates: ClockIcon,
};

export default function EvidenceTimelineScreen() {
  const [filter, setFilter] = useState<Filter>('all');
  const events = useMemo(
    () => (filter === 'all' ? sampleTimeline : sampleTimeline.filter((e) => e.category === filter)),
    [filter],
  );

  return (
    <TabScreen>
      <EvidenceHeader current="timeline" />

      <View style={styles.filters}>
        <FilterPills options={filters} value={filter} onChange={setFilter} />
      </View>

      <View style={styles.timeline}>
        {events.map((e) => {
          const Icon = icons[e.category];
          return (
            <View key={e.title} style={styles.item}>
              <View style={styles.rail}>
                <IconTile tone="lavender" size={40} rounded={13} style={styles.tile}>
                  <Icon />
                </IconTile>
                <View style={styles.line} />
              </View>
              <View style={styles.body}>
                <Text style={styles.title}>{e.title}</Text>
                <Text style={styles.meta}>
                  {e.when} · {timelineCategoryLabel[e.category]}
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
