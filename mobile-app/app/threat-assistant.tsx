// AI Threat Assistant. Not in Figma; uses the Add Evidence styling.
// Paste a message to check it for possible warning signs, on this device.
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import HeroShield from '../assets/icons/evidence-hero-shield.svg';
import LockPurple from '../assets/icons/lock-purple.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GradientView } from '@/components/ui/GradientView';
import { Input } from '@/components/ui/Input';
import { analyzeMessage, type AnalysisResult } from '@/services/threatAnalyzer';
import { colors, fontFamilyFor, radius, spacing, textStyle } from '@/theme';

const headline: Record<AnalysisResult['level'], string> = {
  none: 'No common warning signs found',
  some: 'Some possible warning signs',
  high: 'Several warning signs found',
};

export default function ThreatAssistantScreen() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);

  return (
    <ScrollScreen>
      <ScreenHeader title="Threat Assistant" subtitle="Understand a worrying message" onBack />

      <View style={styles.notice}>
        <LockPurple />
        <Text style={styles.noticeText}>
          The text is checked on this device and is not saved or sent anywhere.
        </Text>
      </View>

      <Input
        label="Paste the message"
        value={text}
        onChangeText={(t) => {
          setText(t);
          setResult(null);
        }}
        placeholder="Paste or type the message you received"
        multiline
        tinted
        style={styles.field}
      />

      <Button
        variant="cta"
        label="Check message"
        fullWidth
        disabled={text.trim().length === 0}
        onPress={() => setResult(analyzeMessage(text))}
        style={styles.cta}
      />

      {result ? (
        <Card rounded={radius.list} style={styles.result}>
          <View style={styles.resultHead}>
            <GradientView colors={['#F9DFEC', '#E3D6FB']} angle={135} style={styles.tile}>
              <HeroShield />
            </GradientView>
            <Text style={styles.resultTitle}>{headline[result.level]}</Text>
          </View>

          {result.signs.map((s) => (
            <View key={s.id} style={styles.sign}>
              <Text style={styles.signLabel}>{s.label}</Text>
              <Text style={styles.signBody}>{s.explanation}</Text>
            </View>
          ))}

          <Text style={styles.guidance}>
            {result.level === 'none'
              ? 'This check looks for common patterns only. If the message still worries you, trust that feeling and talk to someone you trust.'
              : 'You do not have to reply or do what they ask. Consider keeping a private record and talking to someone you trust.'}
          </Text>

          <View style={styles.actions}>
            <Button label="Preserve evidence" variant="secondary" size="sm" onPress={() => router.push('/evidence/new')} />
            <Button label="Get support" variant="soft" size="sm" onPress={() => router.push('/support')} />
          </View>
        </Card>
      ) : null}

      <Text style={styles.disclaimer}>
        This assistant is a guide, not a legal decision or emergency service. If you are in danger, contact local
        emergency services.
      </Text>
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  notice: {
    marginTop: spacing.md,
    padding: spacing.md + 2,
    borderRadius: radius.md + 4,
    backgroundColor: '#F2EBFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  noticeText: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.primary, flex: 1 },
  field: { marginTop: spacing.lg },
  cta: { marginTop: spacing.lg },

  result: { marginTop: spacing.xl, padding: spacing.lg },
  resultHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  tile: { width: 58, height: 58, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  resultTitle: { fontFamily: fontFamilyFor('en', 'regular'), fontSize: 19, lineHeight: 26, color: colors.textHeading, flex: 1 },
  sign: { marginTop: spacing.md, paddingLeft: spacing.md, borderLeftWidth: 3, borderLeftColor: '#E7DEEF' },
  signLabel: { ...textStyle('bodyStrong'), color: colors.text },
  signBody: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  guidance: { ...textStyle('body'), fontSize: 14, color: colors.textBody, marginTop: spacing.lg },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },

  disclaimer: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.xl, textAlign: 'center' },
});
