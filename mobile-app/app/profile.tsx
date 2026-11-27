// Profile: an optional nickname, kept only on this phone and used in the
// Home greeting. No real name, photo or contact details are asked for.
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { MAX_NICKNAME, useProfileStore } from '@/store/useProfileStore';
import { colors, radius, spacing, textStyle } from '@/theme';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const saved = useProfileStore((s) => s.nickname);
  const setNickname = useProfileStore((s) => s.setNickname);
  const [name, setName] = useState(saved);

  const save = async () => {
    await setNickname(name);
    if (router.canGoBack()) router.back();
    else router.replace('/settings');
  };

  return (
    <ScrollScreen>
      <ScreenHeader title={t('profile.title')} subtitle={t('profile.subtitle')} onBack />

      <Input
        label={t('profile.nickname')}
        hint={t('profile.nicknameHint')}
        placeholder={t('profile.placeholder')}
        value={name}
        onChangeText={setName}
        maxLength={MAX_NICKNAME}
        autoCapitalize="words"
        autoCorrect={false}
        style={styles.input}
      />

      <Card rounded={radius.list} style={styles.card}>
        <Text style={styles.cardText}>{t('profile.privacy')}</Text>
      </Card>

      <Button variant="cta" label={t('profile.save')} fullWidth onPress={save} style={styles.cta} />
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  input: { marginTop: spacing.xl },
  card: { marginTop: spacing.lg, padding: spacing.lg },
  cardText: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  cta: { marginTop: spacing.xxl },
});
