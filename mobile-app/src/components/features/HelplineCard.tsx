// HelplineCard: one Sri Lankan helpline with tap-to-call, optional WhatsApp
// or email, and where the number was checked.
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { Helpline } from '@/data/helplines';
import { callNumber, openEmail, openLink, openWhatsApp } from '@/utils/reachOut';
import { colors, font, radius, spacing, textStyle } from '@/theme';

export function HelplineCard({ helpline, compact }: { helpline: Helpline; compact?: boolean }) {
  const { t } = useTranslation();
  const name = t(`helplines.${helpline.id}.name`);

  return (
    <Card rounded={radius.list} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.text}>
          <Text style={styles.name}>{name}</Text>
          {!compact ? <Text style={styles.desc}>{t(`helplines.${helpline.id}.desc`)}</Text> : null}
        </View>
        <Text style={styles.number} accessibilityLabel={t('helplines.numberLabel', { number: helpline.call.split('').join(' ') })}>
          {helpline.call}
        </Text>
      </View>

      <View style={styles.actions}>
        <Button
          variant="primary"
          label={t('helplines.call', { number: helpline.call })}
          onPress={() => callNumber(helpline.call)}
          accessibilityHint={name}
          style={styles.action}
        />
        {helpline.whatsapp ? (
          <Button variant="secondary" label={t('helplines.whatsapp')} onPress={() => openWhatsApp('', helpline.whatsapp)} style={styles.action} />
        ) : null}
        {helpline.email ? (
          <Button variant="secondary" label={t('helplines.email')} onPress={() => openEmail(helpline.email!)} style={styles.action} />
        ) : null}
      </View>

      {!compact ? (
        <Pressable onPress={() => openLink(helpline.source.url)} accessibilityRole="link" hitSlop={6}>
          <Text style={styles.source}>{t('helplines.source', { source: helpline.source.label })}</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  text: { flex: 1 },
  name: { ...textStyle('bodyStrong'), color: colors.textHeading },
  desc: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textSecondary, marginTop: 2 },
  number: { fontFamily: font('bold'), fontSize: 26, lineHeight: 32, color: colors.primary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  action: { flexGrow: 1 },
  source: { ...textStyle('caption'), color: colors.textLink, marginTop: spacing.md, textDecorationLine: 'underline' },
});
