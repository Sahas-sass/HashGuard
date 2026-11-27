// ActionPlanHeader: title and the Safety Plan / Reporting / Cases switch
// shared by the three Action Plan screens.
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { spacing } from '@/theme';

type Section = 'plan' | 'reporting' | 'cases';

const options = [
  { value: 'plan', label: 'Safety Plan' },
  { value: 'reporting', label: 'Reporting' },
  { value: 'cases', label: 'Cases' },
] as const;

const routes: Record<Section, Href> = {
  plan: '/action-plan',
  reporting: '/action-plan/report-hub',
  cases: '/action-plan/cases',
};

export function ActionPlanHeader({ current }: { current: Section }) {
  return (
    <>
      <ScreenHeader title="Action Plan" subtitle="Calm, practical next steps" />
      <View style={styles.tabs}>
        <SegmentedTabs
          options={options}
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
