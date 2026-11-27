// SupportHeader: title and the Trusted Circle / Resources / Learning
// switch shared by the three Support screens.
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { spacing } from '@/theme';

type Section = 'circle' | 'resources' | 'learning';

const options = [
  { value: 'circle', label: 'supportHub.tabCircle' },
  { value: 'resources', label: 'supportHub.tabResources' },
  { value: 'learning', label: 'supportHub.tabLearning' },
] as const;

const routes: Record<Section, Href> = {
  circle: '/support',
  resources: '/support/resources',
  learning: '/support/learn',
};

export function SupportHeader({ current }: { current: Section }) {
  const { t } = useTranslation();
  return (
    <>
      <ScreenHeader title={t('supportHub.title')} subtitle={t('supportHub.subtitle')} />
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
