// Settings (Figma: "Settings"). Grouped rows for account, privacy,
// accessibility and app preferences.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text } from 'react-native';

import RowArrow from '../../../assets/icons/row-arrow.svg';
import AboutIcon from '../../../assets/icons/settings-about.svg';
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
import { Chip } from '@/components/ui/Chip';
import { loadDemoData } from '@/data/demo';
import { isEncrypted } from '@/db/client';
import { quickExit } from '@/hooks/useQuickExit';
import { appLanguage, languageNames } from '@/i18n/language';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import { useDataStore } from '@/store/useDataStore';
import { confirm, notice } from '@/utils/confirm';
import { lockAfterLabel } from '@/utils/lockLabel';
import { colors, spacing, textStyle } from '@/theme';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const hasPin = useAuthStore((s) => s.hasPin);
  const prefs = useAuthStore((s) => s.prefs);
  const biometricsAvailable = useAuthStore((s) => s.biometricsAvailable);
  const setAppLock = useAuthStore((s) => s.setAppLock);
  const setBiometrics = useAuthStore((s) => s.setBiometrics);
  const setQuickExit = useAuthStore((s) => s.setQuickExit);
  const setBlockScreenshots = useAuthStore((s) => s.setBlockScreenshots);
  const duress = useAuthStore((s) => s.duress);
  const duressSession = useAuthStore((s) => s.duressSession);
  const [encrypted, setEncrypted] = useState<boolean | null>(null);

  useEffect(() => {
    isEncrypted().then(setEncrypted, () => setEncrypted(false));
  }, []);

  const loadData = useDataStore((s) => s.load);
  const wipe = useDataStore((s) => s.wipe);
  const resetAll = useAuthStore((s) => s.resetAll);
  const nickname = useProfileStore((s) => s.nickname);
  const clearProfile = useProfileStore((s) => s.clear);

  const loadDemo = async () => {
    const ok = await confirm({
      title: t('settings.loadDemoTitle'),
      message: t('settings.loadDemoBody'),
      confirmLabel: t('settings.loadDemoConfirm'),
    });
    if (!ok) return;
    await loadDemoData();
    await loadData();
  };

  const deleteAll = async () => {
    const ok = await confirm({
      title: t('settings.deleteAllTitle'),
      message: t('settings.deleteAllBody'),
      confirmLabel: t('settings.deleteAllConfirm'),
      destructive: true,
    });
    if (!ok) return;
    await wipe();
    await clearProfile();
    await resetAll();
    router.replace('/welcome');
  };

  // Turning app lock on without a PIN sends you to create one first.
  const toggleAppLock = (on: boolean) => {
    if (on && !hasPin) router.push({ pathname: '/set-pin', params: { mode: 'change' } });
    else setAppLock(on);
  };

  return (
    <TabScreen>
      <ScreenHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <GroupLabel>{t('settings.groupAccount')}</GroupLabel>
      <ListGroup>
        <ListRow
          title={t('settings.profile')}
          subtitle={nickname || t('settings.profileSub')}
          icon={<ProfileIcon />}
          right={<RowArrow />}
          onPress={() => router.push('/profile')}
        />
        <ListRow
          title={hasPin ? t('settings.changePin') : t('settings.setPin')}
          subtitle={hasPin ? t('settings.changePinSub') : t('settings.setPinSub')}
          icon={<LockIcon />}
          right={<RowArrow />}
          onPress={() => router.push({ pathname: '/set-pin', params: { mode: 'change' } })}
        />
      </ListGroup>

      <GroupLabel>{t('settings.groupPrivacy')}</GroupLabel>
      <ListGroup>
        <ListRow
          title={t('settings.appLock')}
          subtitle={t('settings.appLockSub')}
          icon={<LockIcon />}
          right={<Toggle value={hasPin && prefs.appLock} onValueChange={toggleAppLock} accessibilityLabel={t('settings.appLock')} />}
        />
        {hasPin ? (
          <ListRow
            title={t('settings.autoLock')}
            subtitle={lockAfterLabel((k) => t(k), prefs.lockAfterMs)}
            icon={<LockIcon />}
            right={<RowArrow />}
            onPress={() => router.push('/auto-lock')}
          />
        ) : null}
        {hasPin && !duressSession ? (
          <ListRow
            title={t('settings.emergencyPin')}
            subtitle={duress === 'wipe' ? t('settings.emergencyWipe') : duress === 'decoy' ? t('settings.emergencyDecoy') : t('settings.emergencyOff')}
            icon={<EyeOffIcon />}
            right={<RowArrow />}
            onPress={() => router.push('/emergency-pin')}
          />
        ) : null}
        {hasPin ? (
          <ListRow
            title={t('settings.fingerprint')}
            subtitle={biometricsAvailable ? t('settings.fingerprintSub') : t('settings.fingerprintUnavailable')}
            icon={<LockIcon />}
            right={
              <Toggle
                value={prefs.biometrics}
                onValueChange={setBiometrics}
                disabled={!biometricsAvailable}
                accessibilityLabel={t('settings.fingerprint')}
              />
            }
          />
        ) : null}
        <ListRow
          title={t('settings.quickExit')}
          subtitle={t('settings.quickExitSub')}
          icon={<EyeOffIcon />}
          right={<Toggle value={prefs.quickExit} onValueChange={setQuickExit} accessibilityLabel={t('settings.quickExit')} />}
        />
        <ListRow
          title={t('settings.blockScreenshots')}
          subtitle={t('settings.blockScreenshotsSub')}
          icon={<EyeOffIcon />}
          right={
            <Toggle
              value={prefs.blockScreenshots}
              onValueChange={setBlockScreenshots}
              accessibilityLabel={t('settings.blockScreenshots')}
            />
          }
        />
        <ListRow
          title={t('settings.tryQuickExit')}
          subtitle={t('settings.tryQuickExitSub')}
          icon={<EyeOffIcon />}
          right={<RowArrow />}
          onPress={quickExit}
        />
      </ListGroup>

      <GroupLabel>{t('settings.groupAccessibility')}</GroupLabel>
      <ListGroup>
        <ListRow
          title={t('settings.language')}
          subtitle={languageNames[appLanguage].native}
          icon={<LanguageIcon />}
          right={<RowArrow />}
          onPress={() => router.push({ pathname: '/language', params: { from: 'settings' } })}
        />
        <ListRow
          title={t('settings.textSize')}
          subtitle={t('settings.textSizeSub')}
          icon={<TextSizeIcon />}
          right={<RowArrow />}
          onPress={() => notice(t('settings.textSize'), t('settings.textSizeBody'))}
        />
      </ListGroup>

      <GroupLabel>{t('settings.groupPreferences')}</GroupLabel>
      <ListGroup>
        <ListRow
          title={t('settings.theme')}
          subtitle={t('settings.themeSub')}
          icon={<ThemeIcon />}
          right={<RowArrow />}
          onPress={() => notice(t('settings.theme'), t('settings.themeBody'))}
        />
        <ListRow
          title={t('settings.about')}
          subtitle={t('settings.aboutSub')}
          icon={<AboutIcon />}
          right={<RowArrow />}
          onPress={() => router.push('/about')}
        />
      </ListGroup>

      <GroupLabel>{t('settings.groupData')}</GroupLabel>
      <ListGroup>
        <ListRow
          title={t('settings.encryption')}
          subtitle={encrypted ? t('settings.encryptionOnSub') : t('settings.encryptionOffSub')}
          icon={<LockIcon />}
          right={
            encrypted === null ? null : (
              <Chip
                label={encrypted ? t('settings.encryptionOn') : t('settings.encryptionOff')}
                tone={encrypted ? 'success' : 'neutral'}
              />
            )
          }
        />
        <ListRow
          title={t('settings.loadDemo')}
          subtitle={t('settings.loadDemoSub')}
          icon={<AboutIcon />}
          right={<RowArrow />}
          onPress={loadDemo}
        />
        <ListRow
          title={t('settings.deleteAll')}
          subtitle={t('settings.deleteAllSub')}
          icon={<LockIcon />}
          right={<RowArrow />}
          onPress={deleteAll}
        />
      </ListGroup>
      <Text style={styles.storageNote}>{t('settings.storageNote')}</Text>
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
