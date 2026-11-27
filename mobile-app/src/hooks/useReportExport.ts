// Hook: export one or more evidence records (optionally as a case) to a
// PDF. Asks first whether to include photos, because they may be sensitive.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { caseStatusChip } from '@/data/sampleCases';
import { evidenceTypeLabel, statusChip } from '@/data/sampleEvidence';
import { photoDataUri } from '@/services/attachments';
import { sharePdf } from '@/services/exportReport';
import { buildReportHtml, type ReportRecord } from '@/services/report';
import { useDataStore } from '@/store/useDataStore';
import type { EvidenceRecord, SafetyCase } from '@/types';
import { choose, notice } from '@/utils/confirm';
import { formatDate } from '@/utils/format';

export function useReportExport() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);

  const exportReport = async (records: EvidenceRecord[], safetyCase?: SafetyCase) => {
    if (busy) return;
    const { attachments, logEvent } = useDataStore.getState();
    const withPhotos = records.map((record) => ({ record, photos: attachments.filter((a) => a.evidenceId === record.id) }));
    const photoCount = withPhotos.reduce((n, r) => n + r.photos.length, 0);

    let includePhotos = false;
    if (photoCount > 0) {
      const answer = await choose({
        title: t('report.includeTitle'),
        message: t('report.includeBody'),
        options: [
          { value: 'with', label: t('report.withPhotos') },
          { value: 'without', label: t('report.withoutPhotos') },
        ],
      });
      if (answer === null) return;
      includePhotos = answer === 'with';
    }

    setBusy(true);
    try {
      const reportRecords: ReportRecord[] = await Promise.all(
        withPhotos.map(async ({ record, photos }) => ({
          record,
          photos: includePhotos ? await Promise.all(photos.map(async (p) => ({ ...p, dataUri: await photoDataUri(p) }))) : photos,
        })),
      );
      const html = buildReportHtml({
        t: (key, options) => (options ? t(key, options) : t(key)) as string,
        formatDate,
        records: reportRecords,
        safetyCase,
        includePhotos,
        typeLabel: (r) => evidenceTypeLabel(r.type),
        statusLabel: (r) => statusChip[r.status].label,
        caseStatusLabel: (c) => caseStatusChip[c.status].label,
      });
      const name = `HashGuard-${safetyCase?.id ?? (records.length === 1 ? records[0].id : 'evidence')}.pdf`;
      await sharePdf(html, name, safetyCase ? t('report.exportCase') : t('report.export'));
      await logEvent('PDF report exported', 'reports');
    } catch (e) {
      console.warn('Report export failed', e);
      notice(t('report.export'), t('report.failed'));
    } finally {
      setBusy(false);
    }
  };

  return { exportReport, busy };
}
