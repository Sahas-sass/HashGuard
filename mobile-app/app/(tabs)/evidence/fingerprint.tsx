// On-device fingerprint explainer. Not in Figma; uses the Add Evidence
// intro styling. Hashes text locally with SHA-256 to show how it works.
import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import HeroShield from '../../../assets/icons/evidence-hero-shield.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { GradientView } from '@/components/ui/GradientView';
import { Input } from '@/components/ui/Input';
import { colors, fontFamilyFor, radius, spacing, textStyle } from '@/theme';

export default function FingerprintScreen() {
  const [text, setText] = useState('Sample record text');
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
      <ScreenHeader title="Fingerprint" subtitle="How records are protected" onBack />

      <View style={styles.intro}>
        <GradientView colors={['#F9DFEC', '#E3D6FB']} angle={135} style={styles.tile}>
          <HeroShield />
        </GradientView>
        <Text style={styles.title}>Change one letter, the code changes</Text>
        <Text style={styles.body}>
          Your device turns a record into a short unique code. If anything in the record changes, the code changes
          too. Try editing the text below.
        </Text>
      </View>

      <Input label="Record text" value={text} onChangeText={setText} multiline tinted style={styles.input} />

      <View style={styles.hashBox}>
        <Text style={styles.hashLabel}>SHA-256 fingerprint</Text>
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
    fontFamily: fontFamilyFor('en', 'regular'),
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
