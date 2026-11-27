// AI Threat Assistant. Not in Figma; uses the Add Evidence styling.
// Paste a message to check it for possible warning signs, on this device.
// Shows each sign with why it was flagged (the words that matched).
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
import { callNumber } from '@/utils/reachOut';
import { colors, font, radius, spacing, textStyle } from '@/theme';

const levelTone: Record<AnalysisResult['level'], { bg: string; fg: string }> = {
  none: { bg: '#EAF6EE', fg: '#2F7A4A' },
  low: { bg: '#FFF6E5', fg: '#9A6410' },
  some: { bg: '#FFF0E6', fg: '#B0521A' },
  high: { bg: colors.dangerSoft, fg: colors.danger },
};

export default function ThreatAssistantScreen() {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const tone = result ? levelTone[result.level] : null;

  return (
    <ScrollScreen>
      <ScreenHeader title={t('threat.title')} subtitle={t('threat.subtitle')} onBack />

      <View style={styles.notice}>
        <LockPurple />
        <Text style={styles.noticeText}>{t('threat.privacy')}</Text>
      </View>

      <Input
        label={t('threat.inputLabel')}
        value={text}
        onChangeText={(v) => {
          setText(v);
          setResult(null);
        }}
        placeholder={t('threat.placeholder')}
        multiline
        tinted
        style={styles.field}
      />

      <Button
        variant="cta"
        label={t('threat.check')}
        fullWidth
        disabled={text.trim().length === 0}
        onPress={() => setResult(analyzeMessage(text))}
        style={styles.cta}
      />

      {result?.urgent ? (
        <View style={styles.urgent} accessibilityRole="alert">
          <Text style={styles.urgentTitle}>{t('threat.urgentTitle')}</Text>
          <Text style={styles.urgentBody}>{t('threat.urgentBody')}</Text>
          <View style={styles.row}>
            <Button variant="danger" size="sm" label={t('helplines.call', { number: '119' })} onPress={() => callNumber('119')} />
            <Button variant="secondary" size="sm" label={t('helplines.call', { number: '1926' })} onPress={() => callNumber('1926')} />
          </View>
        </View>
      ) : null}

      {result && tone ? (
        <Card rounded={radius.list} style={styles.result}>
          <View style={styles.resultHead}>
            <GradientView colors={['#F9DFEC', '#E3D6FB']} angle={135} style={styles.tile}>
              <HeroShield />
            </GradientView>
            <View style={styles.resultText}>
              <View style={[styles.levelPill, { backgroundColor: tone.bg }]}>
                <Text style={[styles.levelText, { color: tone.fg }]}>{t(`threat.level.${result.level}`)}</Text>
              </View>
              <Text style={styles.resultTitle}>{t(`threat.headline.${result.level}`)}</Text>
            </View>
          </View>

          {result.signs.length ? <Text style={styles.whyTitle}>{t('threat.why')}</Text> : null}
          {result.signs.map((s) => (
            <View key={s.id} style={styles.sign}>
              <Text style={styles.signLabel}>{t(`threat.sign.${s.id}.label`)}</Text>
              <Text style={styles.signBody}>{t(`threat.sign.${s.id}.explain`)}</Text>
              <Text style={styles.matched}>
                {t('threat.matched')} {s.matches.map((m) => `“${m}”`).join(', ')}
              </Text>
            </View>
          ))}

          <Text style={styles.guidance}>{t(`threat.guidance.${result.level}`)}</Text>

          <View style={styles.row}>
            <Button label={t('threat.preserve')} variant="secondary" size="sm" onPress={() => router.push('/evidence/new')} />
            <Button label={t('threat.support')} variant="soft" size="sm" onPress={() => router.push('/support/resources')} />
          </View>
        </Card>
      ) : null}

      <Text style={styles.disclaimer}>{t('threat.disclaimer')}</Text>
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

  urgent: { marginTop: spacing.xl, padding: spacing.lg, borderRadius: radius.md + 4, backgroundColor: colors.dangerSoft },
  urgentTitle: { ...textStyle('bodyStrong'), color: colors.danger },
  urgentBody: { ...textStyle('body'), fontSize: 14, color: colors.text, marginTop: 2 },

  result: { marginTop: spacing.lg, padding: spacing.lg },
  resultHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  tile: { width: 58, height: 58, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  resultText: { flex: 1, gap: 4 },
  levelPill: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm + 2, paddingVertical: 3, borderRadius: radius.pill },
  levelText: { ...textStyle('label'), fontSize: 12 },
  resultTitle: { fontFamily: font('regular'), fontSize: 19, lineHeight: 26, color: colors.textHeading },
  whyTitle: { ...textStyle('label'), color: '#63586C', marginTop: spacing.lg },
  sign: { marginTop: spacing.md, paddingLeft: spacing.md, borderLeftWidth: 3, borderLeftColor: '#E7DEEF' },
  signLabel: { ...textStyle('bodyStrong'), color: colors.text },
  signBody: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  matched: { ...textStyle('caption'), fontSize: 12, lineHeight: 18, color: colors.primary, marginTop: 2 },
  guidance: { ...textStyle('body'), fontSize: 14, color: colors.textBody, marginTop: spacing.lg },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },

  disclaimer: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.xl, textAlign: 'center' },
});
