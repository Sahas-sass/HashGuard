// EvidenceHeader: title, "add" button and the Vault / Timeline switch shared
// by the two Evidence tab screens.
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import AddIcon from '../../../assets/icons/evidence-add.svg';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { colors, spacing } from '@/theme';

type View_ = 'vault' | 'timeline';

const options = [
  { value: 'vault', label: 'Evidence Vault' },
  { value: 'timeline', label: 'Timeline' },
] as const;

export function EvidenceHeader({ current }: { current: View_ }) {
  return (
    <>
      <ScreenHeader
        title="Evidence"
        subtitle="Private records stored on this device"
        right={
          <Pressable
            onPress={() => router.push('/evidence/new')}
            accessibilityRole="button"
            accessibilityLabel="Add evidence"
            style={({ pressed }) => [styles.add, pressed && styles.pressed]}
          >
            <AddIcon />
          </Pressable>
        }
      />
      <View style={styles.tabs}>
        <SegmentedTabs
          options={options}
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
