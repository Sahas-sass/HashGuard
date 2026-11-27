// Tab section: Home, Evidence, Action Plan, Support, Settings, shown in the
// floating tab bar from the Figma screens.
import { Redirect, Tabs } from 'expo-router';

import { BottomTabBar } from '@/components/layout/BottomTabBar';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme';

export default function TabsLayout() {
  const status = useAuthStore((s) => s.status);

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
      <Tabs.Screen name="home/index" options={{ title: 'Home' }} />
      <Tabs.Screen name="evidence" options={{ title: 'Evidence' }} />
      <Tabs.Screen name="action-plan" options={{ title: 'Action Plan' }} />
      <Tabs.Screen name="support" options={{ title: 'Support' }} />
      <Tabs.Screen name="settings/index" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
