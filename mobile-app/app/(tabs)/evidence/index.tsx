// Evidence Vault (Figma: "Evidance 01"). Searchable list of private records.
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ArrowRightSm from '../../../assets/icons/arrow-right-purple-sm.svg';
import FilterIcon from '../../../assets/icons/filter.svg';
import LockPurple from '../../../assets/icons/lock-purple.svg';
import PlusWhite from '../../../assets/icons/plus-white.svg';
import SearchIcon from '../../../assets/icons/search.svg';
import { EvidenceHeader } from '@/components/features/EvidenceHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { sampleEvidence, statusChip } from '@/data/sampleEvidence';
import { colors, fontFamilyFor, radius, spacing, textStyle } from '@/theme';

export default function EvidenceVaultScreen() {
  const [query, setQuery] = useState('');

  const records = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sampleEvidence;
    return sampleEvidence.filter((r) => `${r.title} ${r.id}`.toLowerCase().includes(q));
  }, [query]);

  return (
    <TabScreen>
      <EvidenceHeader current="vault" />

      <View style={styles.searchRow}>
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder="Search records"
          leftIcon={<SearchIcon />}
          style={styles.search}
          returnKeyType="search"
        />
        <Pressable style={styles.filter} accessibilityRole="button" accessibilityLabel="Filter records">
          <FilterIcon />
        </Pressable>
      </View>

      <View style={styles.notice}>
        <LockPurple />
        <View style={styles.noticeText}>
          <Text style={styles.noticeTitle}>Stored privately</Text>
          <Text style={styles.noticeBody}>No sensitive previews are shown.</Text>
        </View>
      </View>

      <View style={styles.list}>
        {records.map((r) => {
          const chip = statusChip[r.status];
          return (
            <Card key={r.id} rounded={radius.list} style={styles.card}>
              <View style={styles.cardTop}>
                <Chip label={r.id} tone="lavender" style={styles.pill} />
                <Chip label={chip.label} tone={chip.tone} style={styles.pill} />
              </View>
              <Text style={styles.cardTitle}>{r.title}</Text>
              <Text style={styles.cardMeta}>
                {r.date} · Fingerprint: {r.fingerprint}
              </Text>
              <Pressable
                onPress={() => router.push(`/evidence/${r.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`View details for ${r.title}, ${r.id}`}
                style={styles.details}
                hitSlop={6}
              >
                <Text style={styles.detailsText}>View details</Text>
                <ArrowRightSm />
              </Pressable>
            </Card>
          );
        })}
        {records.length === 0 ? <Text style={styles.empty}>No records match “{query}”.</Text> : null}
      </View>

      <Button
        variant="cta"
        label="Add Evidence"
        icon={<PlusWhite />}
        fullWidth
        onPress={() => router.push('/evidence/new')}
        style={styles.cta}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  search: { flex: 1 },
  filter: {
    width: 50,
    height: 50,
    borderRadius: radius.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  notice: {
    marginTop: spacing.md,
    padding: spacing.md + 2,
    borderRadius: radius.md + 4,
    backgroundColor: '#F2EBFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  noticeText: { flex: 1 },
  noticeTitle: { ...textStyle('label'), color: colors.primary },
  noticeBody: { ...textStyle('caption'), color: colors.textSecondary },

  list: { marginTop: spacing.md, gap: spacing.md },
  card: { padding: spacing.lg },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
  pill: { borderRadius: radius.pill },
  cardTitle: {
    fontFamily: fontFamilyFor('en', 'regular'),
    fontSize: 18,
    lineHeight: 25,
    color: colors.textHeading,
    marginTop: spacing.md,
  },
  cardMeta: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 2 },
  details: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  detailsText: { ...textStyle('label'), color: colors.primary },
  empty: { ...textStyle('body'), color: colors.textSecondary, textAlign: 'center', paddingVertical: spacing.xl },

  cta: { marginTop: spacing.lg },
});
