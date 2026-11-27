// Evidence record details. Not in Figma; uses the vault card styling.
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { evidenceTypeLabel, statusChip } from '@/data/sampleEvidence';
import { useDataStore } from '@/store/useDataStore';
import { formatDate } from '@/utils/format';
import { isSample } from '@/data/demo';
import i18n from '@/i18n';
import { colors, font, radius, spacing, textStyle } from '@/theme';

export default function EvidenceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const record = useDataStore((s) => s.evidence.find((r) => r.id === id));

  if (!record) {
    return (
      <TabScreen>
        <ScreenHeader title="Record not found" onBack />
        <Text style={styles.body}>This record is not on this device.</Text>
      </TabScreen>
    );
  }

  const chip = statusChip[record.status];

  return (
    <TabScreen>
      <ScreenHeader title={record.title} subtitle={record.id} onBack />

      <Card rounded={radius.list} style={styles.card}>
        <View style={styles.chips}>
          <Chip label={record.id} tone="lavender" style={styles.pill} />
          {isSample(record.id) ? <Chip label={i18n.t('common.sample')} tone="neutral" style={styles.pill} /> : null}
          <Chip label={chip.label} tone={chip.tone} style={styles.pill} />
        </View>
        <Field label="Record type" value={evidenceTypeLabel(record.type)} />
        <Field label="Recorded" value={formatDate(record.createdAt)} />
        <Field label="Description" value={record.description} />
        <Field label="SHA-256 fingerprint" value={record.fingerprint ?? 'Not created'} />
        <Field label="Stored" value="On this device only" />
      </Card>

      <Button
        variant="cta"
        label="Verify fingerprint"
        fullWidth
        onPress={() => router.push('/evidence/fingerprint')}
        style={styles.cta}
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
  body: { ...textStyle('body'), color: colors.textSecondary, marginTop: spacing.lg },
  cta: { marginTop: spacing.xl },
});
