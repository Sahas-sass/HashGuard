// Service: photo attachments for evidence records.
//
// - Photos come from the system photo picker or the camera. The picker
//   needs no gallery permission; HashGuard never reads the whole gallery.
// - Each original file gets a SHA-256 fingerprint when it is picked, and the
//   hash is checked again just before saving.
// - The file is then encrypted with AES-256-GCM and written to the app's
//   private folder. The key lives in secure storage (Keychain / Keystore).
//   This works in Expo Go too, unlike database encryption.
// - The picker's temporary copy is deleted afterwards.
import * as Crypto from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';

import * as vault from './fileVault';
import { allowLeaving } from './lockGuard';
import { getItem, setItem } from './secureStorage';
import type { Attachment } from '@/types';
import { newId } from '@/utils/format';

const KEY_NAME = 'hg.files.key.v1';
let keyPromise: Promise<Crypto.AESEncryptionKey> | null = null;

/** A photo that has been picked and fingerprinted but not saved yet. */
export type PickedPhoto = {
  uri: string;
  mimeType: string;
  width: number;
  height: number;
  size: number;
  sha256: string;
};

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  return toHex(await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, bytes));
}

async function loadKey(): Promise<Crypto.AESEncryptionKey> {
  const saved = await getItem(KEY_NAME);
  if (saved && /^[0-9a-f]{64}$/.test(saved)) return Crypto.AESEncryptionKey.import(saved, 'hex');
  const key = await Crypto.AESEncryptionKey.generate(Crypto.AESKeySize.AES256);
  await setItem(KEY_NAME, await key.encoded('hex'));
  return key;
}

function fileKey(): Promise<Crypto.AESEncryptionKey> {
  keyPromise ??= loadKey().catch((e) => {
    keyPromise = null;
    throw e;
  });
  return keyPromise;
}

async function inspect(asset: ImagePicker.ImagePickerAsset): Promise<PickedPhoto> {
  const bytes = await vault.readPicked(asset.uri);
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? 'image/jpeg',
    width: asset.width,
    height: asset.height,
    size: bytes.length,
    sha256: await sha256(bytes),
  };
}

const pickerOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 1,
  exif: false,
  base64: false,
};

/** Opens the system photo picker. Returns [] if the person cancels. */
export async function pickPhotos(limit = 5): Promise<PickedPhoto[]> {
  allowLeaving();
  const result = await ImagePicker.launchImageLibraryAsync({
    ...pickerOptions,
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
  });
  if (result.canceled) return [];
  return Promise.all(result.assets.map(inspect));
}

/** Opens the camera. Returns null if cancelled; throws 'camera-denied'. */
export async function takePhoto(): Promise<PickedPhoto | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) throw new Error('camera-denied');
  allowLeaving();
  const result = await ImagePicker.launchCameraAsync(pickerOptions);
  if (result.canceled || !result.assets[0]) return null;
  return inspect(result.assets[0]);
}

/** Encrypts a picked photo into the vault and returns its details. */
export async function storePhoto(evidenceId: string, photo: PickedPhoto): Promise<Attachment> {
  const bytes = await vault.readPicked(photo.uri);
  if ((await sha256(bytes)) !== photo.sha256) throw new Error('The photo changed after it was picked');
  const sealed = await Crypto.aesEncryptAsync(bytes, await fileKey());
  const id = newId('ph');
  await vault.writeSealed(id, await sealed.combined('bytes'));
  vault.discardPicked(photo.uri);
  return {
    id,
    evidenceId,
    mimeType: photo.mimeType,
    width: photo.width,
    height: photo.height,
    size: photo.size,
    sha256: photo.sha256,
    createdAt: Date.now(),
  };
}

/** Decrypts a stored photo into a data URI for display or the PDF. */
export async function photoDataUri(a: Attachment): Promise<string> {
  const sealed = Crypto.AESSealedData.fromCombined(await vault.readSealed(a.id));
  const b64 = await Crypto.aesDecryptAsync(sealed, await fileKey(), { output: 'base64' });
  return `data:${a.mimeType};base64,${b64}`;
}

/** Forgets a picked photo that will not be saved. */
export function discardPhoto(photo: PickedPhoto): void {
  vault.discardPicked(photo.uri);
}

export function deletePhotoFile(id: string): void {
  vault.removeSealed(id);
}

export function deleteAllPhotoFiles(): void {
  vault.removeAllSealed();
}
