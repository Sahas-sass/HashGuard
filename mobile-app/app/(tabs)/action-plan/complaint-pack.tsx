// Report pack preview. Not in Figma; uses the Action Plan styling.
// Prepares text the person can copy into a report. Nothing is sent.
import * as Clipboard from 'expo-clipboard';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useDataStore } from '@/store/useDataStore';
import type { EvidenceRecord } from '@/types';
import { formatDate } from '@/utils/format';
import { colors, radius, spacing, textStyle } from '@/theme';

function buildReport(evidence: EvidenceRecord[]): string {
  const lines = evidence.length
    ? evidence.map((r) => `• ${r.id} — ${r.title} (${formatDate(r.createdAt)}): ${r.description}`)
    : ['• (No records saved yet)'];
  return [
    'Summary of concern',
    'I am reporting repeated unwanted online contact.',
    '',
    'Evidence records (stored privately on my device):',
    ...lines,
    '',
    'I would like this content reviewed and removed.',
  ].join('\n');
}

export default function ComplaintPackScreen() {
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const evidence = useDataStore((s) => s.evidence);
  const addCase = useDataStore((s) => s.addCase);
  const saved = useRef(false);
  const report = buildReport(evidence);

  const copy = async () => {
    await Clipboard.setStringAsync(report);
    // The first copy on this visit is saved as a case to track in Cases.
    if (!saved.current) {
      saved.current = true;
      await addCase({
        title: 'Platform report',
        summary: 'Report text prepared and copied for sharing.',
        evidenceIds: evidence.map((r) => r.id),
      });
      setToast('Report text copied and saved to Cases');
    } else {
      setToast('Report text copied');
    }
  };

  return (
    <>
      <TabScreen>
        <ScreenHeader title="Report pack" subtitle="Review before you share" onBack />

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            HashGuard prepares information only. It does not submit reports automatically.
          </Text>
        </View>

        <Card rounded={radius.list} style={styles.card}>
          <Text style={styles.report} selectable>
            {report}
          </Text>
        </Card>

        <Button variant="cta" label="Copy report text" fullWidth onPress={copy} style={styles.cta} />
      </TabScreen>
      <Toast message={toast} onHide={hideToast} />
    </>
  );
}

const styles = StyleSheet.create({
  notice: { marginTop: spacing.lg, padding: spacing.md + 2, borderRadius: radius.md + 4, backgroundColor: '#F2EBFF' },
  noticeText: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.primary },
  card: { marginTop: spacing.md, padding: spacing.lg },
  report: { ...textStyle('body'), fontSize: 14, color: colors.text },
  cta: { marginTop: spacing.lg },
});
