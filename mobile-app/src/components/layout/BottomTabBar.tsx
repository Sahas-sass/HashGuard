// BottomTabBar: the floating, rounded tab bar from the Figma screens.
import { usePathname, type Tabs } from 'expo-router';
import type { ComponentProps, FC } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import TabActionIcon from '../../../assets/icons/tab-action.svg';
import TabActionActiveIcon from '../../../assets/icons/tab-action-active.svg';
import TabEvidenceIcon from '../../../assets/icons/tab-evidence.svg';
import TabEvidenceActiveIcon from '../../../assets/icons/tab-evidence-active.svg';
import TabHomeIcon from '../../../assets/icons/tab-home.svg';
import TabHomeActiveIcon from '../../../assets/icons/tab-home-active.svg';
import TabSettingsIcon from '../../../assets/icons/tab-settings.svg';
import TabSettingsActiveIcon from '../../../assets/icons/tab-settings-active.svg';
import TabSupportIcon from '../../../assets/icons/tab-support.svg';
import TabSupportActiveIcon from '../../../assets/icons/tab-support-active.svg';
import { bottomNav, colors, radius, shadows, textStyle } from '@/theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

type Icon = FC<SvgProps>;

const tabIcons: Record<string, { icon: Icon; active: Icon }> = {
  'home/index': { icon: TabHomeIcon, active: TabHomeActiveIcon },
  evidence: { icon: TabEvidenceIcon, active: TabEvidenceActiveIcon },
  'action-plan': { icon: TabActionIcon, active: TabActionActiveIcon },
  support: { icon: TabSupportIcon, active: TabSupportActiveIcon },
  'settings/index': { icon: TabSettingsIcon, active: TabSettingsActiveIcon },
};

/** Screens shown full-screen, without the tab bar (as in Figma). */
const hiddenOn = ['/evidence/new'];

export function BottomTabBar({ state, descriptors, emitter, navigateToTab }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  if (hiddenOn.includes(pathname)) return null;

  return (
    <View
      style={[styles.bar, { bottom: Math.max(insets.bottom, bottomNav.inset) }]}
      accessibilityRole="tablist"
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;
        const icons = tabIcons[route.name];
        const IconComponent = focused ? icons?.active : icons?.icon;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.item}
          >
            <View style={[styles.iconBox, focused && styles.iconBoxActive]}>
              {IconComponent ? <IconComponent /> : null}
            </View>
            <Text style={focused ? styles.labelActive : styles.label} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: bottomNav.inset,
    right: bottomNav.inset,
    height: bottomNav.height,
    flexDirection: 'row',
    borderRadius: radius.nav,
    borderWidth: 1,
    borderColor: colors.borderNav,
    backgroundColor: colors.surfaceTranslucent,
    ...shadows.floating,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: { backgroundColor: colors.primary, ...shadows.activeTab },
  label: { ...textStyle('tab'), color: colors.textMuted },
  labelActive: { ...textStyle('tabActive'), color: colors.primary },
});
