// Evidence record details. Not in Figma; uses the vault card styling.
// Shows the record, its encrypted photos, and exports a PDF report.
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { PhotoGrid, type GridPhoto } from '@/components/features/PhotoGrid';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { isSample } from '@/data/demo';
import { evidenceTypeLabel, statusChip } from '@/data/sampleEvidence';
import { useReportExport } from '@/hooks/useReportExport';
import { pickPhotos, takePhoto, type PickedPhoto } from '@/services/attachments';
import { useDataStore } from '@/store/useDataStore';
import { confirm, notice } from '@/utils/confirm';
import { formatDate } from '@/utils/format';
import { colors, font, radius, spacing, textStyle } from '@/theme';

const MAX_PHOTOS = 10;

export default function EvidenceDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const record = useDataStore((s) => s.evidence.find((r) => r.id === id));
  const allAttachments = useDataStore((s) => s.attachments);
  const addPhotos = useDataStore((s) => s.addPhotos);
  const removePhoto = useDataStore((s) => s.removePhoto);
  const { exportReport, busy: exporting } = useReportExport();
  const [adding, setAdding] = useState(false);

  const attachments = useMemo(() => allAttachments.filter((a) => a.evidenceId === id), [allAttachments, id]);
  const grid: GridPhoto[] = useMemo(
    () => attachments.map((a) => ({ key: a.id, sha256: a.sha256, attachment: a })),
    [attachments],
  );

  if (!record) {
    return (
      <TabScreen>
        <ScreenHeader title={t('evidenceDetail.notFound')} onBack />
        <Text style={styles.body}>{t('evidenceDetail.notFoundBody')}</Text>
      </TabScreen>
    );
  }

  const chip = statusChip[record.status];
  const room = MAX_PHOTOS - attachments.length;

  const add = async (source: 'library' | 'camera') => {
    if (adding || room <= 0) return;
    setAdding(true);
    try {
      let picked: PickedPhoto[] = [];
      if (source === 'library') picked = await pickPhotos(room);
      else {
        const p = await takePhoto();
        if (p) picked = [p];
      }
      if (picked.length) await addPhotos(record.id, picked.slice(0, room));
    } catch (e) {
      notice(t('photos.title'), e instanceof Error && e.message === 'camera-denied' ? t('photos.cameraDenied') : t('photos.failed'));
    } finally {
      setAdding(false);
    }
  };

  const remove = async (p: GridPhoto) => {
    const ok = await confirm({
      title: t('photos.removeTitle'),
      message: t('photos.removeBody'),
      confirmLabel: t('photos.removeConfirm'),
      destructive: true,
    });
    if (ok) await removePhoto(p.key);
  };

  return (
    <TabScreen>
      <ScreenHeader title={record.title} subtitle={record.id} onBack />

      <Card rounded={radius.list} style={styles.card}>
        <View style={styles.chips}>
          <View style={styles.ids}>
            <Chip label={record.id} tone="lavender" style={styles.pill} />
            {isSample(record.id) ? <Chip label={t('common.sample')} tone="neutral" style={styles.pill} /> : null}
          </View>
          <Chip label={chip.label} tone={chip.tone} style={styles.pill} />
        </View>
        <Field label={t('evidenceDetail.type')} value={evidenceTypeLabel(record.type)} />
        <Field label={t('evidenceDetail.recorded')} value={formatDate(record.createdAt)} />
        <Field label={t('evidenceDetail.description')} value={record.description} />
        <Field label={t('evidenceDetail.fingerprint')} value={record.fingerprint ?? t('evidenceDetail.notCreated')} mono={Boolean(record.fingerprint)} />
        <Field label={t('evidenceDetail.stored')} value={t('evidenceDetail.storedValue')} />
      </Card>

      <Card rounded={radius.list} style={styles.card}>
        <Text style={styles.sectionTitle}>{t('photos.title')}</Text>
        <Text style={styles.hint}>{attachments.length ? t('photos.count', { count: attachments.length }) : t('photos.none')}</Text>
        <PhotoGrid photos={grid} onRemove={remove} />
        <Text style={styles.hint}>{t('photos.hint')}</Text>
        {room > 0 ? (
          <View style={styles.row}>
            <Button label={t('photos.choose')} variant="secondary" onPress={() => add('library')} loading={adding} style={styles.half} />
            <Button label={t('photos.take')} variant="secondary" onPress={() => add('camera')} disabled={adding} style={styles.half} />
          </View>
        ) : null}
      </Card>

      <Button
        variant="cta"
        label={t('report.export')}
        fullWidth
        loading={exporting}
        onPress={() => exportReport([record])}
        style={styles.cta}
      />
      <Button
        variant="secondary"
        label={t('evidenceDetail.verify')}
        fullWidth
        onPress={() => router.push('/evidence/fingerprint')}
        style={styles.secondary}
      />
    </TabScreen>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, mono && styles.mono]} selectable={mono}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.lg, padding: spacing.lg },
  chips: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm, marginBottom: spacing.xs },
  ids: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, flexShrink: 1 },
  pill: { borderRadius: radius.pill },
  field: { marginTop: spacing.md },
  label: { ...textStyle('caption'), color: colors.textSecondary },
  value: { fontFamily: font('regular'), fontSize: 16, lineHeight: 23, color: colors.text, marginTop: 2 },
  mono: { fontFamily: 'monospace', fontSize: 13, lineHeight: 19 },
  sectionTitle: { ...textStyle('heading'), color: colors.textHeading },
  hint: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: spacing.md },
  half: { flex: 1 },
  body: { ...textStyle('body'), color: colors.textSecondary, marginTop: spacing.lg },
  cta: { marginTop: spacing.xl },
  secondary: { marginTop: spacing.sm + 2 },
});
