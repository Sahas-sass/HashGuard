// Case details. Not in Figma; uses the record card styling.
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { caseStatusChip, sampleCases } from '@/data/sampleCases';
import { colors, fontFamilyFor, radius, spacing, textStyle } from '@/theme';

export default function CaseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = sampleCases.find((c) => c.id === id);

  if (!item) {
    return (
      <TabScreen>
        <ScreenHeader title="Case not found" onBack />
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
          <Chip label={chip.label} tone={chip.tone} style={styles.pill} />
        </View>
        <Field label="Created" value={item.created} />
        <Field label="Summary" value={item.summary} />
        <Field label="Linked evidence" value={item.evidenceIds.join(', ')} />
      </Card>

      <Button
        variant="cta"
        label="Open report pack"
        fullWidth
        onPress={() => router.push('/action-plan/complaint-pack')}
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
  value: { fontFamily: fontFamilyFor('en', 'regular'), fontSize: 16, lineHeight: 23, color: colors.text, marginTop: 2 },
  cta: { marginTop: spacing.xl },
});
