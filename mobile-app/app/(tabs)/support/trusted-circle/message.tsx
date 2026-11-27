// Prepare a message for a trusted contact (or anyone), then open SMS or
// WhatsApp with it filled in. HashGuard never sends anything itself.
//   /support/trusted-circle/message          -> pick the recipient in the app
//   /support/trusted-circle/message?id=…     -> to a saved trusted contact
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import { useDataStore } from '@/store/useDataStore';
import { formatPhone } from '@/utils/phone';
import { openSms, openWhatsApp } from '@/utils/reachOut';
import { colors, radius, spacing, textStyle } from '@/theme';

const templates = ['message.templateTalk', 'message.templateUrgent', 'message.templateReport'] as const;

export default function MessageScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const contact = useDataStore((s) => s.contacts.find((c) => c.id === id));
  const [template, setTemplate] = useState<(typeof templates)[number]>(templates[0]);
  const [text, setText] = useState(() => t(templates[0]));
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  const pick = (key: (typeof templates)[number]) => {
    setTemplate(key);
    setText(t(key));
  };

  const body = text.trim();
  const phone = contact?.phone ?? null;

  const sms = async () => {
    if (!(await openSms(body, phone))) {
      await Clipboard.setStringAsync(body);
      setToast(t('message.smsUnavailable'));
    }
  };
  const whatsapp = async () => {
    if (!(await openWhatsApp(body, phone))) setToast(t('message.whatsappUnavailable'));
  };
  const copy = async () => {
    await Clipboard.setStringAsync(body);
    setToast(t('message.copied'));
  };

  return (
    <>
      <TabScreen>
        <ScreenHeader
          title={contact ? t('message.titleTo', { name: contact.name }) : t('message.title')}
          subtitle={phone ? formatPhone(phone) : t('message.subtitle')}
          onBack
        />

        <Text style={styles.label}>{t('message.choose')}</Text>
        <View style={styles.templates} accessibilityRole="radiogroup">
          {templates.map((key) => {
            const selected = key === template;
            return (
              <Pressable
                key={key}
                onPress={() => pick(key)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                style={[styles.template, selected && styles.templateSelected]}
              >
                <Text style={styles.templateText}>{t(key)}</Text>
              </Pressable>
            );
          })}
        </View>

        <Input label={t('message.edit')} value={text} onChangeText={setText} multiline tinted style={styles.input} />

        {contact && !phone ? (
          <Pressable onPress={() => router.push({ pathname: '/support/trusted-circle/add', params: { id: contact.id } })} hitSlop={6}>
            <Text style={styles.link}>{t('message.addPhone')}</Text>
          </Pressable>
        ) : null}

        <View style={styles.actions}>
          <Button variant="cta" label={t('message.sms')} onPress={sms} disabled={!body} fullWidth />
          <Button variant="secondary" label={t('message.whatsapp')} onPress={whatsapp} disabled={!body} fullWidth />
          <Button variant="ghost" label={t('message.copy')} onPress={copy} disabled={!body} />
        </View>

        <Text style={styles.note}>{t('message.note')}</Text>
      </TabScreen>
      <Toast message={toast} onHide={hideToast} />
    </>
  );
}

const styles = StyleSheet.create({
  label: { ...textStyle('label'), color: '#63586C', marginTop: spacing.lg, marginBottom: spacing.sm },
  templates: { gap: spacing.sm },
  template: {
    padding: spacing.md,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  templateSelected: { borderColor: '#9B78DD', backgroundColor: '#FCF9FF' },
  templateText: { ...textStyle('body'), fontSize: 14, color: colors.text },
  input: { marginTop: spacing.lg },
  link: { ...textStyle('label'), color: colors.textLink, marginTop: spacing.md },
  actions: { gap: spacing.sm + 2, marginTop: spacing.xl },
  note: { ...textStyle('caption'), color: colors.textSecondary, textAlign: 'center', marginTop: spacing.md },
});
