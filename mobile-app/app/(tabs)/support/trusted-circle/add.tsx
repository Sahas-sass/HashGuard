// Add a trusted contact. Not in Figma; uses the Add Evidence form styling.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { FilterPills } from '@/components/ui/FilterPills';
import { Input } from '@/components/ui/Input';
import { useDataStore } from '@/store/useDataStore';
import type { ContactPreference } from '@/types';
import { formatPhone, normalizePhone } from '@/utils/phone';
import { colors, spacing, textStyle } from '@/theme';

const preferences = [
  { value: 'Call', label: 'Call' },
  { value: 'Message', label: 'Message' },
] as const;

export default function AddContactScreen() {
  // /support/trusted-circle/add?id=… edits an existing contact.
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useDataStore((s) => s.contacts.find((c) => c.id === id));
  const addContact = useDataStore((s) => s.addContact);
  const updateContact = useDataStore((s) => s.updateContact);
  const [name, setName] = useState(existing?.name ?? '');
  const [relationship, setRelationship] = useState(existing?.relationship ?? '');
  const [prefers, setPrefers] = useState<ContactPreference>(existing?.prefers ?? 'Message');
  const { t } = useTranslation();
  const [phoneText, setPhoneText] = useState(existing?.phone ? formatPhone(existing.phone) : '');
  const phone = normalizePhone(phoneText);
  const phoneInvalid = phoneText.trim().length > 0 && phone === null;

  const canSave = name.trim().length > 0 && relationship.trim().length > 0 && !phoneInvalid;

  const save = async () => {
    const fields = { name: name.trim(), relationship: relationship.trim(), prefers, phone };
    if (existing) await updateContact({ ...existing, ...fields });
    else await addContact(fields);
    router.back();
  };

  return (
    <TabScreen>
      <ScreenHeader title={existing ? 'Edit contact' : 'Add contact'} subtitle="Someone you feel safe with" onBack />

      <Input label="Name" value={name} onChangeText={setName} placeholder="Their name" style={styles.field} />
      <Input
        label="Relationship"
        value={relationship}
        onChangeText={setRelationship}
        placeholder="For example: aunt, teacher, friend"
        style={styles.field}
      />

      <Input
        label={t('contact.phone')}
        value={phoneText}
        onChangeText={setPhoneText}
        placeholder="077 123 4567"
        keyboardType="phone-pad"
        autoComplete="tel"
        hint={phoneInvalid ? t('contact.phoneInvalid') : t('contact.phoneHint')}
        style={styles.field}
      />

      <Text style={styles.label}>They prefer</Text>
      <FilterPills options={preferences} value={prefers} onChange={setPrefers} />

      <Text style={styles.note}>Contacts are stored only on this device.</Text>

      <View style={styles.actions}>
        <Button label="Cancel" variant="secondary" onPress={() => router.back()} style={styles.action} />
        <Button label="Save contact" variant="cta" onPress={save} disabled={!canSave} style={styles.action} />
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  field: { marginTop: spacing.lg },
  label: { ...textStyle('label'), color: '#63586C', marginTop: spacing.lg, marginBottom: spacing.sm, marginLeft: 2 },
  note: { ...textStyle('caption'), color: colors.textSecondary, marginTop: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: spacing.xl },
  action: { flex: 1 },
});
