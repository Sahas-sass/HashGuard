// Repository: photo attachment details (the encrypted files are handled by
// services/attachments.ts).
import * as db from '../client';
import type { Row } from '../schema';
import type { Attachment } from '@/types';

const toAttachment = (r: Row): Attachment => ({
  id: String(r.id),
  evidenceId: String(r.evidenceId),
  mimeType: String(r.mimeType ?? 'image/jpeg'),
  width: Number(r.width ?? 0),
  height: Number(r.height ?? 0),
  size: Number(r.size ?? 0),
  sha256: String(r.sha256),
  createdAt: Number(r.createdAt),
});

export async function listAttachments(): Promise<Attachment[]> {
  return (await db.all('attachments')).map(toAttachment);
}

export async function saveAttachment(a: Attachment): Promise<void> {
  await db.upsert('attachments', { ...a });
}

export async function deleteAttachment(id: string): Promise<void> {
  await db.remove('attachments', id);
}
