// File vault (phones): stores encrypted attachment files in the app's
// private documents folder, which other apps and the photo gallery cannot
// read. Contents are already encrypted by services/attachments.ts.
// The web preview uses fileVault.web.ts.
import { Directory, File, Paths } from 'expo-file-system';

function vaultDir(): Directory {
  const dir = new Directory(Paths.document, 'evidence-files');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

/** Reads a file the photo picker or camera returned. */
export async function readPicked(uri: string): Promise<Uint8Array<ArrayBuffer>> {
  return new File(uri).bytes();
}

/** Deletes the picker's temporary copy so no unencrypted copy is left. */
export function discardPicked(uri: string): void {
  try {
    if (!uri.startsWith(Paths.cache.uri)) return; // never touch files outside our cache
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // The system cleans the cache eventually; nothing else to do.
  }
}

export async function writeSealed(id: string, bytes: Uint8Array): Promise<void> {
  await new File(vaultDir(), `${id}.bin`).write(bytes);
}

export async function readSealed(id: string): Promise<Uint8Array<ArrayBuffer>> {
  return new File(vaultDir(), `${id}.bin`).bytes();
}

export function removeSealed(id: string): void {
  const f = new File(vaultDir(), `${id}.bin`);
  if (f.exists) f.delete();
}

export function removeAllSealed(): void {
  const dir = new Directory(Paths.document, 'evidence-files');
  if (dir.exists) dir.delete();
}
