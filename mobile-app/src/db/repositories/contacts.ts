// Repository: trusted contacts and checklist progress.
import * as db from '../client';
import type { Row } from '../schema';
import type { TrustedContact } from '@/types';

const toContact = (r: Row): TrustedContact => ({
  id: String(r.id),
  name: String(r.name),
  relationship: String(r.relationship ?? ''),
  prefers: r.prefers === 'Call' ? 'Call' : 'Message',
  phone: r.phone ? String(r.phone) : null,
  createdAt: Number(r.createdAt),
});

export async function listContacts(): Promise<TrustedContact[]> {
  return (await db.all('contacts')).map(toContact);
}

export async function saveContact(contact: TrustedContact): Promise<void> {
  await db.upsert('contacts', { ...contact, phone: contact.phone ?? null });
}

export async function deleteContact(id: string): Promise<void> {
  await db.remove('contacts', id);
}

/** Ticked checklist keys, e.g. "plan:0", "privacy:2". */
export async function listChecked(): Promise<Set<string>> {
  return new Set((await db.all('checklist')).filter((r) => Number(r.done) === 1).map((r) => String(r.key)));
}

export async function setChecked(key: string, done: boolean): Promise<void> {
  if (done) await db.upsert('checklist', { key, done: 1 });
  else await db.remove('checklist', key);
}
