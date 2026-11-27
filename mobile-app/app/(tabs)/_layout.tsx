// Tab section: Home, Evidence, Action Plan, Support, Settings, shown in the
// floating tab bar from the Figma screens.
import { Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { BottomTabBar } from '@/components/layout/BottomTabBar';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme';

export default function TabsLayout() {
  const status = useAuthStore((s) => s.status);
  const { t } = useTranslation();

  // Never mount the app's tabs while locked or before onboarding.
  if (status === 'loading') return null;
  if (status === 'setup') return <Redirect href="/welcome" />;
  if (status === 'locked') return <Redirect href="/lock" />;

  return (
    <Tabs
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="home/index" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="evidence" options={{ title: t('tabs.evidence') }} />
      <Tabs.Screen name="action-plan" options={{ title: t('tabs.actionPlan') }} />
      <Tabs.Screen name="support" options={{ title: t('tabs.support') }} />
      <Tabs.Screen name="settings/index" options={{ title: t('tabs.settings') }} />
    </Tabs>
  );
}
