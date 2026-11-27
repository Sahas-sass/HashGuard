// On-device fingerprint explainer. Not in Figma; uses the Add Evidence
// intro styling. Hashes text locally with SHA-256 to show how it works.
import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import HeroShield from '../../../assets/icons/evidence-hero-shield.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { GradientView } from '@/components/ui/GradientView';
import { Input } from '@/components/ui/Input';
import { colors, font, radius, spacing, textStyle } from '@/theme';

export default function FingerprintScreen() {
  const { t } = useTranslation();
  const [text, setText] = useState(() => t('fingerprint.sample'));
  const [hash, setHash] = useState('');

  useEffect(() => {
    let active = true;
    Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text).then((h) => active && setHash(h));
    return () => {
      active = false;
    };
  }, [text]);

  return (
    <TabScreen>
      <ScreenHeader title={t('fingerprint.title')} subtitle={t('fingerprint.subtitle')} onBack />

      <View style={styles.intro}>
        <GradientView colors={['#F9DFEC', '#E3D6FB']} angle={135} style={styles.tile}>
          <HeroShield />
        </GradientView>
        <Text style={styles.title}>{t('fingerprint.heading')}</Text>
        <Text style={styles.body}>{t('fingerprint.body')}</Text>
      </View>

      <Input label={t('fingerprint.input')} value={text} onChangeText={setText} multiline tinted style={styles.input} />

      <View style={styles.hashBox}>
        <Text style={styles.hashLabel}>{t('evidenceDetail.fingerprint')}</Text>
        <Text style={styles.hash} selectable>
          {hash}
        </Text>
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  intro: { alignItems: 'center', paddingTop: spacing.xl },
  tile: { width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  title: {
    fontFamily: font('regular'),
    fontSize: 22,
    lineHeight: 30,
    color: colors.textHeading,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  body: { ...textStyle('body'), fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
  input: { marginTop: spacing.xl },
  hashBox: { marginTop: spacing.lg, padding: spacing.lg, borderRadius: radius.md + 2, backgroundColor: '#F2EBFF' },
  hashLabel: { ...textStyle('label'), color: colors.primary },
  hash: { ...textStyle('caption'), color: colors.text, marginTop: spacing.xs, fontFamily: 'monospace' },
});
