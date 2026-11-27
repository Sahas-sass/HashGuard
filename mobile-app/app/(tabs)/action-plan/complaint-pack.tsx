// Report pack. Not in Figma; uses the Action Plan styling.
// Choose the records to include, then copy the report text or create a PDF
// to share. Nothing is sent by HashGuard. The first copy or PDF on a visit
// is saved as a case to track in Cases.
import * as Clipboard from 'expo-clipboard';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useReportExport } from '@/hooks/useReportExport';
import { useDataStore } from '@/store/useDataStore';
import type { EvidenceRecord, SafetyCase } from '@/types';
import { formatDate } from '@/utils/format';
import { colors, radius, spacing, textStyle } from '@/theme';

function buildReportText(t: (key: string) => string, records: EvidenceRecord[]): string {
  const lines = records.length
    ? records.map((r) => `• ${r.id} — ${r.title} (${formatDate(r.createdAt)}): ${r.description}`)
    : [t('pack.noRecordsLine')];
  return [t('pack.textSummary'), t('pack.textConcern'), '', t('pack.textRecords'), ...lines, '', t('pack.textRequest')].join('\n');
}

export default function ComplaintPackScreen() {
  const { t } = useTranslation();
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const evidence = useDataStore((s) => s.evidence);
  const attachments = useDataStore((s) => s.attachments);
  const addCase = useDataStore((s) => s.addCase);
  const { exportReport, busy } = useReportExport();
  const savedCase = useRef<SafetyCase | null>(null);
  // All records are included by default; untick any to leave them out.
  const [excluded, setExcluded] = useState<Set<string>>(new Set());

  const selected = useMemo(() => evidence.filter((r) => !excluded.has(r.id)), [evidence, excluded]);
  const report = buildReportText((k) => t(k), selected);

  const toggle = (id: string) =>
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const ensureCase = async (summary: string): Promise<{ item: SafetyCase; isNew: boolean }> => {
    if (savedCase.current) return { item: savedCase.current, isNew: false };
    const item = await addCase({ title: t('pack.caseTitle'), summary, evidenceIds: selected.map((r) => r.id) });
    savedCase.current = item;
    return { item, isNew: true };
  };

  const copy = async () => {
    await Clipboard.setStringAsync(report);
    const { isNew } = await ensureCase(t('pack.caseSummaryText'));
    setToast(isNew ? t('pack.copiedSaved') : t('pack.copied'));
  };

  const pdf = async () => {
    if (selected.length === 0) {
      setToast(t('pack.pickOne'));
      return;
    }
    const { item } = await ensureCase(t('pack.caseSummaryPdf'));
    await exportReport(selected, item);
  };

  return (
    <>
      <TabScreen>
        <ScreenHeader title={t('pack.title')} subtitle={t('pack.subtitle')} onBack />

        <View style={styles.notice}>
          <Text style={styles.noticeText}>{t('pack.notice')}</Text>
        </View>

        {evidence.length > 0 ? (
          <>
            <Text style={styles.label}>{t('pack.choose', { count: selected.length, total: evidence.length })}</Text>
            <View style={styles.records}>
              {evidence.map((r) => {
                const on = !excluded.has(r.id);
                const photos = attachments.filter((a) => a.evidenceId === r.id).length;
                return (
                  <Pressable
                    key={r.id}
                    onPress={() => toggle(r.id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                    style={[styles.record, on && styles.recordOn]}
                  >
                    <View style={[styles.box, on && styles.boxOn]}>{on ? <Text style={styles.tick}>✓</Text> : null}</View>
                    <View style={styles.recordText}>
                      <Text style={styles.recordTitle}>
                        {r.title} · {r.id}
                      </Text>
                      <Text style={styles.recordMeta}>
                        {formatDate(r.createdAt)}
                        {photos ? ` · ${t('photos.count', { count: photos })}` : ''}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        <Text style={styles.label}>{t('pack.preview')}</Text>
        <Card rounded={radius.list} style={styles.card}>
          <Text style={styles.report} selectable>
            {report}
          </Text>
        </Card>

        <Button variant="cta" label={t('pack.pdf')} fullWidth loading={busy} onPress={pdf} style={styles.cta} />
        <Button variant="secondary" label={t('pack.copy')} fullWidth onPress={copy} style={styles.secondary} />
        <Text style={styles.note}>{t('pack.pdfNote')}</Text>
      </TabScreen>
      <Toast message={toast} onHide={hideToast} />
    </>
  );
}

const styles = StyleSheet.create({
  notice: { marginTop: spacing.lg, padding: spacing.md + 2, borderRadius: radius.md + 4, backgroundColor: '#F2EBFF' },
  noticeText: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.primary },
  label: { ...textStyle('label'), color: '#63586C', marginTop: spacing.lg, marginBottom: spacing.sm },
  records: { gap: spacing.sm },
  record: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  recordOn: { borderColor: '#9B78DD', backgroundColor: '#FCF9FF' },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: '#D7CCE0', alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: '#fff', fontSize: 14, lineHeight: 16, fontWeight: '700' },
  recordText: { flex: 1 },
  recordTitle: { ...textStyle('bodyStrong'), color: colors.text },
  recordMeta: { ...textStyle('caption'), color: colors.textSecondary },
  card: { padding: spacing.lg },
  report: { ...textStyle('body'), fontSize: 14, color: colors.text },
  cta: { marginTop: spacing.lg },
  secondary: { marginTop: spacing.sm + 2 },
  note: { ...textStyle('caption'), color: colors.textSecondary, textAlign: 'center', marginTop: spacing.md },
});
