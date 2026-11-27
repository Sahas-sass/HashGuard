// Cases (Figma: "Action 03"). Prepared reports and their status.
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import PlusWhite from '../../../../assets/icons/plus-white.svg';
import { ActionPlanHeader } from '@/components/features/ActionPlanHeader';
import { RecordCard } from '@/components/features/RecordCard';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/layout/EmptyState';
import { caseStatusChip } from '@/data/sampleCases';
import { useDataStore } from '@/store/useDataStore';
import { formatDate } from '@/utils/format';
import { spacing } from '@/theme';

export default function CasesScreen() {
  const { t } = useTranslation();
  const cases = useDataStore((s) => s.cases);
  return (
    <TabScreen>
      <ActionPlanHeader current="cases" />

      <View style={styles.list}>
        {cases.length === 0 ? (
          <EmptyState
            title={t('cases.emptyTitle')}
            body={t('cases.emptyBody')}
          />
        ) : null}
        {cases.map((c) => (
          <RecordCard
            key={c.id}
            id={c.id}
            title={c.title}
            meta={t('cases.created', { date: formatDate(c.createdAt) })}
            status={caseStatusChip[c.status]}
            linkLabel={t('evidence.viewDetails')}
            onPress={() => router.push(`/action-plan/cases/${c.id}`)}
          />
        ))}
      </View>

      <Button
        variant="cta"
        label={t('cases.prepare')}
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
