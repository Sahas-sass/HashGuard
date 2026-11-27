// File vault (web preview): keeps the encrypted bytes in localStorage as
// base64. Only for demos; browsers limit localStorage to a few megabytes.
const PREFIX = 'hg.file.';

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export async function readPicked(uri: string): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await (await fetch(uri)).arrayBuffer());
}

export function discardPicked(uri: string): void {
  if (uri.startsWith('blob:')) URL.revokeObjectURL(uri);
}

export async function writeSealed(id: string, bytes: Uint8Array): Promise<void> {
  localStorage.setItem(PREFIX + id, toBase64(bytes));
}

export async function readSealed(id: string): Promise<Uint8Array<ArrayBuffer>> {
  const v = localStorage.getItem(PREFIX + id);
  if (!v) throw new Error('Attachment file is missing');
  return fromBase64(v);
}

export function removeSealed(id: string): void {
  localStorage.removeItem(PREFIX + id);
}

export function removeAllSealed(): void {
  for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIX)) localStorage.removeItem(k);
}
