// Cases (Figma: "Action 03"). Prepared reports and their status.
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import PlusWhite from '../../../../assets/icons/plus-white.svg';
import { ActionPlanHeader } from '@/components/features/ActionPlanHeader';
import { RecordCard } from '@/components/features/RecordCard';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { caseStatusChip, sampleCases } from '@/data/sampleCases';
import { spacing } from '@/theme';

export default function CasesScreen() {
  return (
    <TabScreen>
      <ActionPlanHeader current="cases" />

      <View style={styles.list}>
        {sampleCases.map((c) => (
          <RecordCard
            key={c.id}
            id={c.id}
            title={c.title}
            meta={`Created ${c.created}`}
            status={caseStatusChip[c.status]}
            linkLabel="View Details"
            onPress={() => router.push(`/action-plan/cases/${c.id}`)}
          />
        ))}
      </View>

      <Button
        variant="cta"
        label="Prepare Report"
        icon={<PlusWhite />}
        fullWidth
        onPress={() => router.push('/action-plan/complaint-pack')}
        style={styles.cta}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.lg, gap: spacing.md },
  cta: { marginTop: spacing.lg },
});
