// Evidence Vault (Figma: "Evidance 01"). Searchable list of private records.
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import FilterIcon from '../../../assets/icons/filter.svg';
import LockPurple from '../../../assets/icons/lock-purple.svg';
import PlusWhite from '../../../assets/icons/plus-white.svg';
import SearchIcon from '../../../assets/icons/search.svg';
import { EvidenceHeader } from '@/components/features/EvidenceHeader';
import { RecordCard } from '@/components/features/RecordCard';
import { TabScreen } from '@/components/layout/TabScreen';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/layout/EmptyState';
import { evidenceMeta, statusChip } from '@/data/sampleEvidence';
import { useDataStore } from '@/store/useDataStore';
import { colors, radius, spacing, textStyle } from '@/theme';

export default function EvidenceVaultScreen() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const evidence = useDataStore((s) => s.evidence);

  const records = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return evidence;
    return evidence.filter((r) => `${r.title} ${r.id}`.toLowerCase().includes(q));
  }, [query, evidence]);

  return (
    <TabScreen>
      <EvidenceHeader current="vault" />

      <View style={styles.searchRow}>
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder={t('evidence.search')}
          leftIcon={<SearchIcon />}
          style={styles.search}
          returnKeyType="search"
        />
        <Pressable style={styles.filter} accessibilityRole="button" accessibilityLabel={t('evidence.filter')}>
          <FilterIcon />
        </Pressable>
      </View>

      <View style={styles.notice}>
        <LockPurple />
        <View style={styles.noticeText}>
          <Text style={styles.noticeTitle}>{t('evidence.storedTitle')}</Text>
          <Text style={styles.noticeBody}>{t('evidence.storedBody')}</Text>
        </View>
      </View>

      <View style={styles.list}>
        {records.map((r) => (
          <RecordCard
            key={r.id}
            id={r.id}
            title={r.title}
            meta={evidenceMeta(r)}
            status={statusChip[r.status]}
            onPress={() => router.push(`/evidence/${r.id}`)}
          />
        ))}
        {evidence.length === 0 ? (
          <EmptyState
            title={t('evidence.emptyTitle')}
            body={t('evidence.emptyBody')}
          />
        ) : records.length === 0 ? (
          <Text style={styles.empty}>No records match “{query}”.</Text>
        ) : null}
      </View>

      <Button
        variant="cta"
        label={t('evidence.addCta')}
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
  empty: { ...textStyle('body'), color: colors.textSecondary, textAlign: 'center', paddingVertical: spacing.xl },

  cta: { marginTop: spacing.lg },
});
