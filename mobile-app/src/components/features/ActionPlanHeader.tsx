// ActionPlanHeader: title and the Safety Plan / Reporting / Cases switch
// shared by the three Action Plan screens.
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { spacing } from '@/theme';

type Section = 'plan' | 'reporting' | 'cases';

const options = [
  { value: 'plan', label: 'plan.tabPlan' },
  { value: 'reporting', label: 'plan.tabReporting' },
  { value: 'cases', label: 'plan.tabCases' },
] as const;

const routes: Record<Section, Href> = {
  plan: '/action-plan',
  reporting: '/action-plan/report-hub',
  cases: '/action-plan/cases',
};

export function ActionPlanHeader({ current }: { current: Section }) {
  const { t } = useTranslation();
  return (
    <>
      <ScreenHeader title={t('plan.title')} subtitle={t('plan.subtitle')} />
      <View style={styles.tabs}>
        <SegmentedTabs
          options={options.map((o) => ({ ...o, label: t(o.label) }))}
          value={current}
          onChange={(v) => {
            if (v !== current) router.replace(routes[v]);
          }}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  tabs: { marginTop: spacing.md },
});
