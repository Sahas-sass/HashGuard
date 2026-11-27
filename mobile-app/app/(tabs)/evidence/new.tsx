// Add Evidence flow (Figma: "Evidance 02", "Evidance 02" (type), "Evidance 03").
// Steps 1–3 follow Figma. Steps 4–5 (fingerprint, review) reuse the same
// layout because Figma does not include them yet.
import * as Crypto from 'expo-crypto';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import ArrowRightWhite from '../../../assets/icons/arrow-right-white.svg';
import HeroShield from '../../../assets/icons/evidence-hero-shield.svg';
import RecordTypeIcon from '../../../assets/icons/record-type.svg';
import { PhotoGrid, type GridPhoto } from '@/components/features/PhotoGrid';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { GradientView } from '@/components/ui/GradientView';
import { Input } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Toast } from '@/components/ui/Toast';
import { evidenceTypeLabel, evidenceTypes } from '@/data/sampleEvidence';
import { discardPhoto, pickPhotos, takePhoto, type PickedPhoto } from '@/services/attachments';
import { useDataStore } from '@/store/useDataStore';
import type { EvidenceType } from '@/types';
import { colors, font, radius, screenPadding, spacing, textStyle } from '@/theme';

const TOTAL_STEPS = 5;
const MAX_PHOTOS = 10;

export default function AddEvidenceScreen() {
  const [step, setStep] = useState(1);
  const [type, setType] = useState<EvidenceType>('message');
  const addEvidence = useDataStore((s) => s.addEvidence);
  const [saving, setSaving] = useState(false);
  const [description, setDescription] = useState('');
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const { t } = useTranslation();
  const addPhotos = useDataStore((s) => s.addPhotos);
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [picking, setPicking] = useState(false);
  const grid: GridPhoto[] = useMemo(() => photos.map((p) => ({ key: p.uri, sha256: p.sha256, uri: p.uri })), [photos]);

  const addPhoto = async (source: 'library' | 'camera') => {
    const room = MAX_PHOTOS - photos.length;
    if (picking || room <= 0) return;
    setPicking(true);
    try {
      const picked = source === 'library' ? await pickPhotos(room) : [await takePhoto()].filter((p): p is PickedPhoto => p !== null);
      if (picked.length) {
        setPhotos((prev) => [...prev, ...picked].slice(0, MAX_PHOTOS));
        setFingerprint(null); // the fingerprint covers the photos, so make it again
      }
    } catch (e) {
      setToast(e instanceof Error && e.message === 'camera-denied' ? t('photos.cameraDenied') : t('photos.failed'));
    } finally {
      setPicking(false);
    }
  };

  const removePickedPhoto = (g: GridPhoto) => {
    const p = photos.find((x) => x.uri === g.key);
    if (p) discardPhoto(p);
    setPhotos((prev) => prev.filter((x) => x.uri !== g.key));
    setFingerprint(null);
  };

  const back = () => (step > 1 ? setStep(step - 1) : router.back());

  const next = async () => {
    if (step === 3 && description.trim().length === 0) {
      setToast('Add a short, non-sensitive description');
      return;
    }
    if (step === TOTAL_STEPS) {
      if (saving) return;
      setSaving(true);
      try {
        const record = await addEvidence({ type, title: evidenceTypeLabel(type), description: description.trim(), fingerprint });
        if (photos.length) await addPhotos(record.id, photos);
        router.replace(`/evidence/${record.id}`);
      } catch {
        setSaving(false);
        setToast('Could not save. Please try again.');
      }
      return;
    }
    setStep(step + 1);
  };

  const generateFingerprint = async () => {
    const digest = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      // Covers the details and every photo's own SHA-256, so changing any of them changes this.
      [type, description.trim(), ...photos.map((p) => p.sha256), new Date().toISOString()].join('\n'),
    );
    setFingerprint(digest);
  };

  const typeLabel = evidenceTypes.find((t) => t.value === type)?.label ?? '';

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Add Evidence" subtitle={`Step ${step} of ${TOTAL_STEPS}`} onBack={back} />
        <View style={styles.progress}>
          <ProgressBar progress={step / TOTAL_STEPS} label={`Step ${step} of ${TOTAL_STEPS}`} />
        </View>

        {step === 1 && (
          <View style={styles.intro}>
            <HeroTile />
            <Text style={styles.introTitle}>Create a private record</Text>
            <Text style={styles.introBody}>
              Record non-sensitive details only. Original sensitive images remain on your device and are never shown
              here.
            </Text>
          </View>
        )}

        {step === 2 && (
          <View style={styles.section}>
            <Text style={styles.question} accessibilityRole="header">
              What type of record?
            </Text>
            <View style={styles.options} accessibilityRole="radiogroup">
              {evidenceTypes.map((t) => {
                const selected = t.value === type;
                return (
                  <Pressable
                    key={t.value}
                    onPress={() => setType(t.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    style={[styles.option, selected && styles.optionSelected]}
                  >
                    <RecordTypeIcon />
                    <Text style={styles.optionLabel}>{t.label}</Text>
                    <View style={[styles.radio, selected && styles.radioSelected]} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.section}>
            <Text style={styles.question} accessibilityRole="header">
              Add a description
            </Text>
            <Input
              label="Non-sensitive description"
              placeholder="Describe what happened without private details"
              value={description}
              onChangeText={setDescription}
              multiline
              tinted
              hint="Do not include explicit content, passwords, or personal addresses."
              style={styles.field}
            />
            <Text style={styles.photosTitle}>{t('photos.optional')}</Text>
            <Text style={styles.photosHint}>{t('photos.hint')}</Text>
            <PhotoGrid photos={grid} onRemove={removePickedPhoto} />
            {photos.length < MAX_PHOTOS ? (
              <View style={styles.photoButtons}>
                <Button label={t('photos.choose')} variant="secondary" onPress={() => addPhoto('library')} loading={picking} style={styles.actionHalf} />
                <Button label={t('photos.take')} variant="secondary" onPress={() => addPhoto('camera')} disabled={picking} style={styles.actionHalf} />
              </View>
            ) : null}
          </View>
        )}

        {step === 4 && (
          <View style={styles.intro}>
            <HeroTile />
            <Text style={styles.introTitle}>Create a fingerprint</Text>
            <Text style={styles.introBody}>
              A fingerprint is a unique code made from this record on your device. It helps show later that the record
              has not been changed.
            </Text>
            {fingerprint ? (
              <View style={styles.hashBox}>
                <Text style={styles.hashLabel}>SHA-256 fingerprint</Text>
                <Text style={styles.hash} selectable>
                  {fingerprint}
                </Text>
              </View>
            ) : (
              <Button label="Generate fingerprint" variant="secondary" onPress={generateFingerprint} style={styles.generate} />
            )}
          </View>
        )}

        {step === 5 && (
          <View style={styles.section}>
            <Text style={styles.question} accessibilityRole="header">
              Review and save
            </Text>
            <View style={styles.review}>
              <ReviewRow label="Record type" value={typeLabel} />
              <ReviewRow label="Description" value={description.trim()} />
              <ReviewRow label={t('photos.title')} value={photos.length ? t('photos.count', { count: photos.length }) : t('photos.none')} />
              <ReviewRow
                label="Fingerprint"
                value={fingerprint ? `${fingerprint.slice(0, 16)}…` : 'Not created'}
              />
              <ReviewRow label="Stored" value="On this device only" last />
            </View>
          </View>
        )}

        <View style={styles.actions}>
          {step > 1 && <Button label="Back" variant="secondary" onPress={back} style={styles.actionHalf} />}
          <Button
            variant="cta"
            label={step === TOTAL_STEPS ? 'Save record' : 'Continue'}
            iconRight={<ArrowRightWhite />}
            onPress={next}
            style={step > 1 ? styles.actionHalf : styles.actionFull}
          />
        </View>
      </ScrollView>
      <Toast message={toast} onHide={hideToast} />
    </Screen>
  );
}

function HeroTile() {
  return (
    <GradientView colors={['#F9DFEC', '#E3D6FB']} angle={135} style={styles.heroTile}>
      <HeroShield />
    </GradientView>
  );
}

function ReviewRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.reviewRow, !last && styles.reviewDivider]}>
      <Text style={styles.reviewLabel}>{label}</Text>
      <Text style={styles.reviewValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: screenPadding, paddingBottom: spacing.huge * 2 },
  progress: { marginTop: spacing.md },

  intro: { alignItems: 'center', paddingTop: spacing.huge - 8, paddingHorizontal: spacing.md },
  heroTile: { width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  introTitle: {
    fontFamily: font('regular'),
    fontSize: 24,
    lineHeight: 32,
    color: colors.textHeading,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  introBody: { ...textStyle('body'), fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },

  section: { marginTop: spacing.xl },
  question: {
    fontFamily: font('regular'),
    fontSize: 21,
    lineHeight: 28,
    color: colors.textHeading,
  },
  options: { marginTop: spacing.lg, gap: spacing.sm + 2 },
  option: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.group + 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionSelected: { borderColor: '#9B78DD', backgroundColor: '#FCF9FF' },
  optionLabel: { ...textStyle('body'), color: '#564A63', flex: 1 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: '#D7CCE0' },
  radioSelected: { borderWidth: 6, borderColor: colors.primary },

  field: { marginTop: spacing.lg },
  photosTitle: { ...textStyle('bodyStrong'), color: colors.text, marginTop: spacing.xl },
  photosHint: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 2 },
  photoButtons: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: spacing.md },

  hashBox: {
    marginTop: spacing.xl,
    alignSelf: 'stretch',
    padding: spacing.lg,
    borderRadius: radius.md + 2,
    backgroundColor: '#F2EBFF',
  },
  hashLabel: { ...textStyle('label'), color: colors.primary },
  hash: { ...textStyle('caption'), color: colors.text, marginTop: spacing.xs, fontFamily: 'monospace' },
  generate: { alignSelf: 'center', marginTop: spacing.xl },

  review: {
    marginTop: spacing.lg,
    borderRadius: radius.list,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },
  reviewRow: { paddingVertical: spacing.md },
  reviewDivider: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  reviewLabel: { ...textStyle('caption'), color: colors.textSecondary },
  reviewValue: { ...textStyle('bodyStrong'), color: colors.text, marginTop: 2 },

  actions: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: spacing.xxl },
  actionHalf: { flex: 1 },
  actionFull: { flex: 1 },
});
