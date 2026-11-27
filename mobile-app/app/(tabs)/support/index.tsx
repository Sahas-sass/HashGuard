// Trusted Circle (Figma: "Support 01"). Prepare a message for someone you
// trust and manage trusted contacts.
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import * as SMS from 'expo-sms';
import { useCallback, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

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
import i18n from '@/i18n';
import { colors, font, radius, spacing, textStyle } from '@/theme';

const PREPARED_MESSAGE = 'Something online is worrying me. Can we talk when you have a moment?';

export default function TrustedCircleScreen() {
  const contacts = useDataStore((s) => s.contacts);
  const remove = useDataStore((s) => s.removeContact);
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  // Opens the phone's message app with a prepared draft. Nothing is sent
  // unless the person sends it themselves.
  const prepareMessage = async () => {
    if (Platform.OS !== 'web' && (await SMS.isAvailableAsync())) {
      await SMS.sendSMSAsync([], PREPARED_MESSAGE);
      return;
    }
    await Clipboard.setStringAsync(PREPARED_MESSAGE);
    setToast('Message copied. Paste it where you like.');
  };

  return (
    <>
      <TabScreen>
        <SupportHeader current="circle" />

        <Pressable
          onPress={prepareMessage}
          accessibilityRole="button"
          accessibilityLabel="Prepare a message for someone you trust. You choose if and when to send it."
          style={({ pressed }) => [styles.heroWrap, pressed && styles.pressed]}
        >
          <GradientView colors={['#F9DFEA', '#E5D8FB']} angle={163} style={styles.hero}>
            <View style={styles.heroText}>
              <Text style={styles.eyebrow}>Support is close</Text>
              <Text style={styles.heroTitle}>Prepare a message for someone you trust.</Text>
              <Text style={styles.heroBody}>You choose if and when to send it.</Text>
            </View>
            <SupportHeroPeople />
          </GradientView>
        </Pressable>

        <SectionTitle
          title="Trusted contacts"
          actionLabel="Add contact"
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
                  {isSample(c.id) ? <Text style={styles.sample}>{'  '}{i18n.t('common.sample')}</Text> : null}
                </Text>
                <Text style={styles.meta}>
                  {c.relationship} · Prefers {c.prefers}
                </Text>
              </View>
              <IconButton label={`Edit ${c.name}`} onPress={() => router.push({ pathname: '/support/trusted-circle/add', params: { id: c.id } })}>
                <EditIcon />
              </IconButton>
              <IconButton label={`Remove ${c.name}`} onPress={() => remove(c.id)}>
                <TrashIcon />
              </IconButton>
            </Card>
          ))}
          {contacts.length === 0 ? (
            <Text style={styles.empty}>No trusted contacts yet. Add someone you feel safe with.</Text>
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
