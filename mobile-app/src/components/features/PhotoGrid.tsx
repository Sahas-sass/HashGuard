// PhotoGrid: thumbnails of evidence photos. Saved photos are decrypted only
// while shown; nothing decrypted is written to disk. Tap to view full size.
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { photoDataUri } from '@/services/attachments';
import type { Attachment } from '@/types';
import { colors, radius, spacing, textStyle } from '@/theme';

export type GridPhoto = {
  key: string;
  sha256: string;
  /** A displayable uri (picked, not yet saved)… */
  uri?: string;
  /** …or a saved attachment, decrypted on demand. */
  attachment?: Attachment;
};

type PhotoGridProps = {
  photos: GridPhoto[];
  onRemove?: (photo: GridPhoto) => void;
};

function useSource(photo: GridPhoto | null): { uri: string | null; failed: boolean } {
  const [uri, setUri] = useState<string | null>(photo?.uri ?? null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setFailed(false);
    if (!photo) return setUri(null);
    if (photo.uri) return setUri(photo.uri);
    setUri(null);
    if (photo.attachment) {
      photoDataUri(photo.attachment).then(
        (u) => active && setUri(u),
        () => active && setFailed(true),
      );
    }
    return () => {
      active = false;
    };
  }, [photo]);
  return { uri, failed };
}

function Thumb({ photo, index, onOpen, onRemove }: { photo: GridPhoto; index: number; onOpen: () => void; onRemove?: () => void }) {
  const { t } = useTranslation();
  const { uri, failed } = useSource(photo);
  return (
    <View style={styles.thumbWrap}>
      <Pressable onPress={onOpen} accessibilityRole="imagebutton" accessibilityLabel={t('photos.view', { n: index + 1 })} style={styles.thumb}>
        {uri ? (
          <Image source={{ uri }} style={styles.thumbImage} resizeMode="cover" />
        ) : failed ? (
          <Text style={styles.failed}>!</Text>
        ) : (
          <ActivityIndicator color={colors.primary} />
        )}
      </Pressable>
      {onRemove ? (
        <Pressable onPress={onRemove} accessibilityRole="button" accessibilityLabel={t('photos.remove')} hitSlop={8} style={styles.remove}>
          <Text style={styles.removeText}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Viewer({ photo, onClose }: { photo: GridPhoto | null; onClose: () => void }) {
  const { t } = useTranslation();
  const { uri } = useSource(photo);
  return (
    <Modal visible={photo !== null} animationType="fade" onRequestClose={onClose} transparent={false}>
      <SafeAreaView style={styles.viewer}>
        <Pressable onPress={onClose} accessibilityRole="button" style={styles.close} hitSlop={10}>
          <Text style={styles.closeText}>{t('photos.close')}</Text>
        </Pressable>
        <View style={styles.viewerBody}>
          {uri ? <Image source={{ uri }} style={styles.full} resizeMode="contain" /> : <ActivityIndicator color="#fff" />}
        </View>
        {photo ? (
          <ScrollView style={styles.hashBox} contentContainerStyle={styles.hashContent}>
            <Text style={styles.hashLabel}>{t('photos.fingerprint')}</Text>
            <Text style={styles.hash} selectable>
              {photo.sha256}
            </Text>
          </ScrollView>
        ) : null}
      </SafeAreaView>
    </Modal>
  );
}

export function PhotoGrid({ photos, onRemove }: PhotoGridProps) {
  const [open, setOpen] = useState<GridPhoto | null>(null);
  if (photos.length === 0) return null;
  return (
    <>
      <View style={styles.grid}>
        {photos.map((p, i) => (
          <Thumb key={p.key} photo={p} index={i} onOpen={() => setOpen(p)} onRemove={onRemove ? () => onRemove(p) : undefined} />
        ))}
      </View>
      <Viewer photo={open} onClose={() => setOpen(null)} />
    </>
  );
}

const THUMB = 92;

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm + 2, marginTop: spacing.md },
  thumbWrap: { width: THUMB, height: THUMB },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md + 2,
    overflow: 'hidden',
    backgroundColor: '#F2EBFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbImage: { width: '100%', height: '100%' },
  failed: { ...textStyle('heading'), color: colors.danger },
  remove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { fontSize: 18, lineHeight: 20, color: colors.text },
  viewer: { flex: 1, backgroundColor: '#111' },
  close: { alignSelf: 'flex-end', padding: spacing.lg },
  closeText: { ...textStyle('bodyStrong'), color: '#fff' },
  viewerBody: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  full: { width: '100%', height: '100%' },
  hashBox: { maxHeight: 90 },
  hashContent: { padding: spacing.lg },
  hashLabel: { ...textStyle('caption'), color: '#bbb' },
  hash: { ...textStyle('caption'), color: '#fff', fontFamily: 'monospace', marginTop: 2 },
});
