// Trusted Circle (Figma: "Support 01"). Prepare a message for someone you
// trust and manage trusted contacts.
import { router } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import EditIcon from '../../../assets/icons/edit.svg';
import SupportHeroPeople from '../../../assets/icons/support-hero-people.svg';
import TrashIcon from '../../../assets/icons/trash.svg';
import { SupportHeader } from '@/components/features/SupportHeader';
import { SectionTitle } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Card } from '@/components/ui/Card';
import { GradientView } from '@/components/ui/GradientView';
import { Toast } from '@/components/ui/Toast';
import { useDataStore } from '@/store/useDataStore';
import { isSample } from '@/data/demo';
import { formatPhone } from '@/utils/phone';
import { callNumber } from '@/utils/reachOut';
import { colors, font, radius, spacing, textStyle } from '@/theme';

export default function TrustedCircleScreen() {
  const contacts = useDataStore((s) => s.contacts);
  const remove = useDataStore((s) => s.removeContact);
  const { t } = useTranslation();
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  // Opens the message screen; the person chooses if and when to send.
  const prepareMessage = () => router.push('/support/trusted-circle/message');
  const call = async (phone: string) => {
    if (!(await callNumber(phone))) setToast(t('message.callUnavailable'));
  };

  return (
    <>
      <TabScreen>
        <SupportHeader current="circle" />

        <Pressable
          onPress={prepareMessage}
          accessibilityRole="button"
          accessibilityLabel={`${t('supportHub.heroTitle')} ${t('supportHub.heroBody')}`}
          style={({ pressed }) => [styles.heroWrap, pressed && styles.pressed]}
        >
          <GradientView colors={['#F9DFEA', '#E5D8FB']} angle={163} style={styles.hero}>
            <View style={styles.heroText}>
              <Text style={styles.eyebrow}>{t('supportHub.heroEyebrow')}</Text>
              <Text style={styles.heroTitle}>{t('supportHub.heroTitle')}</Text>
              <Text style={styles.heroBody}>{t('supportHub.heroBody')}</Text>
            </View>
            <SupportHeroPeople />
          </GradientView>
        </Pressable>

        <SectionTitle
          title={t('supportHub.contactsTitle')}
          actionLabel={t('supportHub.addContact')}
          onAction={() => router.push('/support/trusted-circle/add')}
        />

        <View style={styles.list}>
          {contacts.map((c) => (
            <Card key={c.id} rounded={radius.list} style={styles.contact}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{c.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.contactText}>
                <Text style={styles.name}>
                  {c.name}
                  {isSample(c.id) ? <Text style={styles.sample}>{'  '}{t('common.sample')}</Text> : null}
                </Text>
                <Text style={styles.meta}>
                  {t('supportHub.prefers', { relationship: c.relationship, pref: t(c.prefers === 'Call' ? 'contact.prefCall' : 'contact.prefMessage') })}
                </Text>
                {c.phone ? <Text style={styles.meta}>{formatPhone(c.phone)}</Text> : null}
                <View style={styles.reach}>
                  {c.phone ? (
                    <Pressable onPress={() => call(c.phone!)} accessibilityRole="button" accessibilityLabel={t('message.callA11y', { name: c.name })} hitSlop={6} style={styles.reachButton}>
                      <Text style={styles.reachText}>{t('message.call')}</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => router.push({ pathname: '/support/trusted-circle/message', params: { id: c.id } })}
                    accessibilityRole="button"
                    accessibilityLabel={t('message.messageA11y', { name: c.name })}
                    hitSlop={6}
                    style={styles.reachButton}
                  >
                    <Text style={styles.reachText}>{t('message.message')}</Text>
                  </Pressable>
                </View>
              </View>
              <IconButton label={t('supportHub.editA11y', { name: c.name })} onPress={() => router.push({ pathname: '/support/trusted-circle/add', params: { id: c.id } })}>
                <EditIcon />
              </IconButton>
              <IconButton label={t('supportHub.removeA11y', { name: c.name })} onPress={() => remove(c.id)}>
                <TrashIcon />
              </IconButton>
            </Card>
          ))}
          {contacts.length === 0 ? (
            <Text style={styles.empty}>{t('supportHub.empty')}</Text>
          ) : null}
        </View>
      </TabScreen>
      <Toast message={toast} onHide={hideToast} />
    </>
  );
}

function IconButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heroWrap: { marginTop: spacing.lg, borderRadius: radius.nav },
  hero: {
    borderRadius: radius.nav,
    padding: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  heroText: { flex: 1 },
  eyebrow: { ...textStyle('overline'), color: colors.textEyebrow },
  heroTitle: {
    fontFamily: font('regular'),
    fontSize: 21,
    lineHeight: 29,
    color: colors.textHeading,
    marginTop: spacing.sm,
  },
  heroBody: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.xs },
  pressed: { opacity: 0.85 },

  reach: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  reachButton: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: colors.iconTileLavender },
  reachText: { ...textStyle('label'), color: colors.primary },
  list: { gap: spacing.sm + 2 },
  contact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    padding: spacing.md,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F2E6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: font('extrabold'), fontSize: 20, color: colors.primary },
  contactText: { flex: 1 },
  sample: { ...textStyle('caption'), color: colors.textSecondary },
  name: { ...textStyle('bodyStrong'), color: colors.text },
  meta: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 1 },
  iconButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  empty: { ...textStyle('body'), color: colors.textSecondary, textAlign: 'center', paddingVertical: spacing.lg },
});
