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
import { loadDemoData } from '@/data/demo';
import { useAuthStore } from '@/store/useAuthStore';
import { useDataStore } from '@/store/useDataStore';
import { confirm } from '@/utils/confirm';
import { colors, spacing, textStyle } from '@/theme';

export default function SettingsScreen() {
  const hasPin = useAuthStore((s) => s.hasPin);
  const prefs = useAuthStore((s) => s.prefs);
  const biometricsAvailable = useAuthStore((s) => s.biometricsAvailable);
  const setAppLock = useAuthStore((s) => s.setAppLock);
  const setBiometrics = useAuthStore((s) => s.setBiometrics);

  const loadData = useDataStore((s) => s.load);
  const wipe = useDataStore((s) => s.wipe);
  const resetAll = useAuthStore((s) => s.resetAll);

  const loadDemo = async () => {
    const ok = await confirm({
      title: 'Load demo data?',
      message: 'Adds fictional records, cases and contacts so you can show how the app works.',
      confirmLabel: 'Load',
    });
    if (!ok) return;
    await loadDemoData();
    await loadData();
  };

  const deleteAll = async () => {
    const ok = await confirm({
      title: 'Delete all data?',
      message: 'This permanently removes your records, cases, contacts and PIN from this phone. It cannot be undone.',
      confirmLabel: 'Delete everything',
      destructive: true,
    });
    if (!ok) return;
    await wipe();
    await resetAll();
    router.replace('/welcome');
  };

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

      <GroupLabel>Your data</GroupLabel>
      <ListGroup>
        <ListRow
          title="Load demo data"
          subtitle="Fictional records for presentations"
          icon={<AboutIcon />}
          right={<RowArrow />}
          onPress={loadDemo}
        />
        <ListRow
          title="Delete all my data"
          subtitle="Removes records, contacts and your PIN from this phone"
          icon={<LockIcon />}
          right={<RowArrow />}
          onPress={deleteAll}
        />
      </ListGroup>
      <Text style={styles.storageNote}>Everything HashGuard saves stays on this phone. Nothing is uploaded.</Text>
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
  storageNote: {
    ...textStyle('caption'),
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  groupLabel: {
    ...textStyle('groupLabel'),
    color: colors.textHeading,
    marginTop: spacing.xl,
    marginBottom: spacing.sm + 2,
  },
});
