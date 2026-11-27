// Case details. Not in Figma; uses the record card styling.
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { FilterPills } from '@/components/ui/FilterPills';
import { caseStatusChip } from '@/data/sampleCases';
import { useReportExport } from '@/hooks/useReportExport';
import { useDataStore } from '@/store/useDataStore';
import type { CaseStatus } from '@/types';
import { formatDate } from '@/utils/format';
import { isSample } from '@/data/demo';
import { colors, font, radius, spacing, textStyle } from '@/theme';

export default function CaseDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useDataStore((s) => s.cases.find((c) => c.id === id));
  const setCaseStatus = useDataStore((s) => s.setCaseStatus);
  const evidence = useDataStore((s) => s.evidence);
  const { exportReport, busy: exporting } = useReportExport();

  if (!item) {
    return (
      <TabScreen>
        <ScreenHeader title={t('cases.notFound')} onBack />
      </TabScreen>
    );
  }

  const chip = caseStatusChip[item.status];

  return (
    <TabScreen>
      <ScreenHeader title={item.title} subtitle={item.id} onBack />

      <Card rounded={radius.list} style={styles.card}>
        <View style={styles.chips}>
          <Chip label={item.id} tone="lavender" style={styles.pill} />
          {isSample(item.id) ? <Chip label={t('common.sample')} tone="neutral" style={styles.pill} /> : null}
          <Chip label={chip.label} tone={chip.tone} style={styles.pill} />
        </View>
        <Field label={t('cases.createdLabel')} value={formatDate(item.createdAt)} />
        <Field label={t('report.summary')} value={item.summary} />
        <Field label={t('report.linked')} value={item.evidenceIds.join(', ') || t('report.none')} />
        <Text style={styles.label}>{t('cases.statusLabel')}</Text>
        <View style={styles.statusRow}>
          <FilterPills
            options={(Object.keys(caseStatusChip) as CaseStatus[]).map((v) => ({ value: v, label: caseStatusChip[v].label }))}
            value={item.status}
            onChange={(v) => setCaseStatus(item.id, v)}
          />
        </View>
      </Card>

      <Button
        variant="cta"
        label={t('report.exportCase')}
        fullWidth
        loading={exporting}
        onPress={() => exportReport(evidence.filter((e) => item.evidenceIds.includes(e.id)), item)}
        style={styles.cta}
      />
      <Button
        variant="secondary"
        label={t('cases.openPack')}
        fullWidth
        onPress={() => router.push('/action-plan/complaint-pack')}
        style={styles.secondary}
      />
    </TabScreen>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.lg, padding: spacing.lg },
  chips: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  pill: { borderRadius: radius.pill },
  field: { marginTop: spacing.md },
  label: { ...textStyle('caption'), color: colors.textSecondary },
  value: { fontFamily: font('regular'), fontSize: 16, lineHeight: 23, color: colors.text, marginTop: 2 },
  statusRow: { marginTop: spacing.sm },
  cta: { marginTop: spacing.xl },
  secondary: { marginTop: spacing.sm + 2 },
});
