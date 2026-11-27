// EvidenceHeader: title, "add" button and the Vault / Timeline switch shared
// by the two Evidence tab screens.
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import AddIcon from '../../../assets/icons/evidence-add.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { colors, spacing } from '@/theme';

type View_ = 'vault' | 'timeline';

const options = [
  { value: 'vault', label: 'evidence.vault' },
  { value: 'timeline', label: 'evidence.timeline' },
] as const;

export function EvidenceHeader({ current }: { current: View_ }) {
  const { t } = useTranslation();
  return (
    <>
      <ScreenHeader
        title={t('evidence.title')}
        subtitle={t('evidence.subtitle')}
        right={
          <Pressable
            onPress={() => router.push('/evidence/new')}
            accessibilityRole="button"
            accessibilityLabel={t('evidence.add')}
            style={({ pressed }) => [styles.add, pressed && styles.pressed]}
          >
            <AddIcon />
          </Pressable>
        }
      />
      <View style={styles.tabs}>
        <SegmentedTabs
          options={options.map((o) => ({ ...o, label: t(o.label) }))}
          value={current}
          onChange={(v) => {
            if (v !== current) router.replace(v === 'vault' ? '/evidence' : '/evidence/timeline');
          }}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  add: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  tabs: { marginTop: spacing.md },
});
