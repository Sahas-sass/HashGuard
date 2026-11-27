// Settings (Figma: "Settings"). Grouped rows for account, privacy,
// accessibility and app preferences.
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import RowArrow from '../../../assets/icons/row-arrow.svg';
import AboutIcon from '../../../assets/icons/settings-about.svg';
import BellIcon from '../../../assets/icons/settings-bell.svg';
import EyeOffIcon from '../../../assets/icons/settings-eye-off.svg';
import LanguageIcon from '../../../assets/icons/settings-language.svg';
import LockIcon from '../../../assets/icons/settings-lock.svg';
import ProfileIcon from '../../../assets/icons/settings-profile.svg';
import TextSizeIcon from '../../../assets/icons/settings-text-size.svg';
import ThemeIcon from '../../../assets/icons/settings-theme.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { ListGroup, ListRow } from '@/components/ui/ListRow';
import { Toggle } from '@/components/ui/Toggle';
import { useAuthStore } from '@/store/useAuthStore';
import { colors, spacing, textStyle } from '@/theme';

export default function SettingsScreen() {
  const hasPin = useAuthStore((s) => s.hasPin);
  const prefs = useAuthStore((s) => s.prefs);
  const biometricsAvailable = useAuthStore((s) => s.biometricsAvailable);
  const setAppLock = useAuthStore((s) => s.setAppLock);
  const setBiometrics = useAuthStore((s) => s.setBiometrics);

  // Turning app lock on without a PIN sends you to create one first.
  const toggleAppLock = (on: boolean) => {
    if (on && !hasPin) router.push({ pathname: '/set-pin', params: { mode: 'change' } });
    else setAppLock(on);
  };
  const [quickExit, setQuickExit] = useState(true);
  const [privateNotifications, setPrivateNotifications] = useState(true);

  return (
    <TabScreen>
      <ScreenHeader title="Settings" subtitle="Your space, your choices" />

      <GroupLabel>Account</GroupLabel>
      <ListGroup>
        <ListRow title="Profile" subtitle="Private on-device profile" icon={<ProfileIcon />} right={<RowArrow />} onPress={() => {}} />
        <ListRow
          title={hasPin ? 'Change PIN' : 'Set a PIN'}
          subtitle={hasPin ? 'Update your 4-digit access code' : 'Keep the app private on this phone'}
          icon={<LockIcon />}
          right={<RowArrow />}
          onPress={() => router.push({ pathname: '/set-pin', params: { mode: 'change' } })}
        />
      </ListGroup>

      <GroupLabel>Privacy &amp; Security</GroupLabel>
      <ListGroup>
        <ListRow
          title="App lock"
          subtitle="Require PIN on launch"
          icon={<LockIcon />}
          right={<Toggle value={hasPin && prefs.appLock} onValueChange={toggleAppLock} accessibilityLabel="App lock" />}
        />
        {hasPin ? (
          <ListRow
            title="Fingerprint unlock"
            subtitle={biometricsAvailable ? 'Use your fingerprint or face' : 'Not set up on this device'}
            icon={<LockIcon />}
            right={
              <Toggle
                value={prefs.biometrics}
                onValueChange={setBiometrics}
                disabled={!biometricsAvailable}
                accessibilityLabel="Fingerprint unlock"
              />
            }
          />
        ) : null}
        <ListRow
          title="Quick Exit"
          subtitle="Open a harmless neutral screen"
          icon={<EyeOffIcon />}
          right={<Toggle value={quickExit} onValueChange={setQuickExit} accessibilityLabel="Quick Exit" />}
        />
        <ListRow
          title="Private notifications"
          subtitle="Hide sensitive details"
          icon={<BellIcon />}
          right={
            <Toggle
              value={privateNotifications}
              onValueChange={setPrivateNotifications}
              accessibilityLabel="Private notifications"
            />
          }
        />
        <ListRow
          title="Try Quick Exit"
          subtitle="Prototype demonstration"
          icon={<EyeOffIcon />}
          right={<RowArrow />}
          onPress={() => router.push('/neutral')}
        />
      </ListGroup>

      <GroupLabel>Accessibility</GroupLabel>
      <ListGroup>
        <ListRow
          title="Language"
          subtitle="English"
          icon={<LanguageIcon />}
          right={<RowArrow />}
          onPress={() => router.push('/language')}
        />
        <ListRow title="Text size" subtitle="Default" icon={<TextSizeIcon />} right={<RowArrow />} onPress={() => {}} />
      </ListGroup>

      <GroupLabel>App Preferences</GroupLabel>
      <ListGroup>
        <ListRow title="Theme" subtitle="Light" icon={<ThemeIcon />} right={<RowArrow />} onPress={() => {}} />
        <ListRow
          title="About HashGuard"
          subtitle="Privacy-first frontend prototype"
          icon={<AboutIcon />}
          right={<RowArrow />}
          onPress={() => {}}
        />
      </ListGroup>
    </TabScreen>
  );
}

function GroupLabel({ children }: { children: string }) {
  return (
    <Text style={styles.groupLabel} accessibilityRole="header">
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  groupLabel: {
    ...textStyle('groupLabel'),
    color: colors.textHeading,
    marginTop: spacing.xl,
    marginBottom: spacing.sm + 2,
  },
});
