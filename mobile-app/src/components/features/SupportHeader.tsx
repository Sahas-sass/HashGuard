// SupportHeader: title and the Trusted Circle / Resources / Learning
// switch shared by the three Support screens.
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { spacing } from '@/theme';

type Section = 'circle' | 'resources' | 'learning';

const options = [
  { value: 'circle', label: 'Trusted Circle' },
  { value: 'resources', label: 'Resources' },
  { value: 'learning', label: 'Learning' },
] as const;

const routes: Record<Section, Href> = {
  circle: '/support',
  resources: '/support/resources',
  learning: '/support/learn',
};

export function SupportHeader({ current }: { current: Section }) {
  return (
    <>
      <ScreenHeader title="Support" subtitle="You do not have to face this alone" />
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
