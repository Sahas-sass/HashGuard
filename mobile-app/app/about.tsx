// About: what HashGuard is, what it promises about privacy, and its limits.
import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScrollScreen } from '@/components/layout/ScrollScreen';
import { BrandMark } from '@/components/ui/BrandMark';
import { Card } from '@/components/ui/Card';
import { appLanguage } from '@/i18n/language';
import { colors, radius, spacing, textStyle } from '@/theme';

const promises = ['about.promise1', 'about.promise2', 'about.promise3', 'about.promise4'] as const;

export default function AboutScreen() {
  const { t } = useTranslation();
  const version = Constants.expoConfig?.version ?? '0.1.0';

  return (
    <ScrollScreen>
      <ScreenHeader title={t('about.title')} subtitle={t('about.version', { version })} onBack />

      <View style={styles.brand}>
        <BrandMark size={44} />
        <Text style={styles.body}>{t('about.body')}</Text>
      </View>

      <Text style={styles.section}>{t('about.promisesTitle')}</Text>
      <Card rounded={radius.list} style={styles.card}>
        {promises.map((p) => (
          <View key={p} style={styles.row}>
            <View style={styles.bullet} />
            <Text style={styles.rowText}>{t(p)}</Text>
          </View>
        ))}
      </Card>

      <Card rounded={radius.list} style={[styles.card, styles.warn]}>
        <Text style={styles.warnTitle}>{t('about.limitsTitle')}</Text>
        <Text style={styles.rowText}>{t('about.limits')}</Text>
      </Card>

      {appLanguage !== 'en' ? <Text style={styles.note}>{t('about.translationNote')}</Text> : null}
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  brand: { marginTop: spacing.lg, gap: spacing.md },
  body: { ...textStyle('body'), fontSize: 15, color: colors.textSecondary },
  section: { ...textStyle('heading'), color: colors.textHeading, marginTop: spacing.xxl, marginBottom: spacing.md },
  card: { padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  bullet: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 7 },
  rowText: { ...textStyle('body'), fontSize: 14, color: colors.text, flex: 1 },
  warn: { marginTop: spacing.lg, backgroundColor: '#FFF7F0', borderColor: '#F3D9C3' },
  warnTitle: { ...textStyle('bodyStrong'), color: colors.textHeading },
  note: { ...textStyle('caption'), color: colors.textSecondary, textAlign: 'center', marginTop: spacing.lg },
});
