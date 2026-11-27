// Zustand store: everything saved on the device (evidence, timeline,
// cases, trusted contacts, checklist ticks). Loads once from the local
// database, and every change is written through to it.
import { create } from 'zustand';

import * as db from '@/db/client';
import * as attachmentRepo from '@/db/repositories/attachments';
import * as caseRepo from '@/db/repositories/cases';
import * as contactRepo from '@/db/repositories/contacts';
import * as evidenceRepo from '@/db/repositories/evidence';
import * as photos from '@/services/attachments';
import type { Attachment, EvidenceRecord, EvidenceType, SafetyCase, TimelineCategory, TrustedContact } from '@/types';
import { newId } from '@/utils/format';

type NewEvidence = { type: EvidenceType; title: string; description: string; fingerprint: string | null };

type DataState = {
  loaded: boolean;
  error: string | null;
  evidence: EvidenceRecord[];
  attachments: Attachment[];
  timeline: Awaited<ReturnType<typeof evidenceRepo.listTimeline>>;
  cases: SafetyCase[];
  contacts: TrustedContact[];
  checked: Set<string>;

  load: () => Promise<void>;
  addEvidence: (input: NewEvidence) => Promise<EvidenceRecord>;
  logEvent: (title: string, category: TimelineCategory) => Promise<void>;
  /** Encrypts picked photos into the vault and links them to a record. */
  addPhotos: (evidenceId: string, picked: photos.PickedPhoto[]) => Promise<Attachment[]>;
  removePhoto: (id: string) => Promise<void>;
  addContact: (c: Omit<TrustedContact, 'id' | 'createdAt'>) => Promise<void>;
  updateContact: (c: TrustedContact) => Promise<void>;
  removeContact: (id: string) => Promise<void>;
  /** Records a prepared report as a case the person can track. */
  addCase: (input: { title: string; summary: string; evidenceIds: string[] }) => Promise<SafetyCase>;
  setCaseStatus: (id: string, status: SafetyCase['status']) => Promise<void>;
  toggleChecked: (key: string) => Promise<void>;
  /** Wipes every table on the device. */
  wipe: () => Promise<void>;
};

export const useDataStore = create<DataState>((set, get) => ({
  loaded: false,
  error: null,
  evidence: [],
  attachments: [],
  timeline: [],
  cases: [],
  contacts: [],
  checked: new Set(),

  load: async () => {
    try {
      const [evidence, attachments, timeline, cases, contacts, checked] = await Promise.all([
        evidenceRepo.listEvidence(),
        attachmentRepo.listAttachments(),
        evidenceRepo.listTimeline(),
        caseRepo.listCases(),
        contactRepo.listContacts(),
        contactRepo.listChecked(),
      ]);
      set({ evidence, attachments, timeline, cases, contacts, checked, loaded: true, error: null });
    } catch (e) {
      set({ loaded: true, error: e instanceof Error ? e.message : 'Could not open local storage' });
    }
  },

  addEvidence: async ({ type, title, description, fingerprint }) => {
    const record: EvidenceRecord = {
      id: evidenceRepo.nextEvidenceId(get().evidence),
      type,
      title,
      description,
      fingerprint,
      status: fingerprint ? 'secured' : 'draft',
      createdAt: Date.now(),
    };
    await evidenceRepo.saveEvidence(record);
    set((s) => ({ evidence: [record, ...s.evidence] }));
    await get().logEvent('Evidence record created', 'evidence');
    if (fingerprint) await get().logEvent('Local fingerprint created', 'evidence');
    return record;
  },

  logEvent: async (title, category) => {
    const event = { id: newId('ev'), title, category, createdAt: Date.now() };
    await evidenceRepo.addTimelineEvent(event);
    set((s) => ({ timeline: [event, ...s.timeline] }));
  },

  addPhotos: async (evidenceId, picked) => {
    const added: Attachment[] = [];
    for (const p of picked) {
      const a = await photos.storePhoto(evidenceId, p);
      await attachmentRepo.saveAttachment(a);
      added.push(a);
    }
    if (added.length) {
      set((s) => ({ attachments: [...s.attachments, ...added] }));
      await get().logEvent('Photo attached', 'evidence');
    }
    return added;
  },

  removePhoto: async (id) => {
    await attachmentRepo.deleteAttachment(id);
    photos.deletePhotoFile(id);
    set((s) => ({ attachments: s.attachments.filter((a) => a.id !== id) }));
  },

  addContact: async (c) => {
    const contact: TrustedContact = { ...c, id: newId('ct'), createdAt: Date.now() };
    await contactRepo.saveContact(contact);
    set((s) => ({ contacts: [...s.contacts, contact] }));
  },

  updateContact: async (c) => {
    await contactRepo.saveContact(c);
    set((s) => ({ contacts: s.contacts.map((x) => (x.id === c.id ? c : x)) }));
  },

  removeContact: async (id) => {
    await contactRepo.deleteContact(id);
    set((s) => ({ contacts: s.contacts.filter((c) => c.id !== id) }));
  },

  addCase: async ({ title, summary, evidenceIds }) => {
    const max = get().cases.reduce((m, c) => Math.max(m, Number(c.id.replace(/\D/g, '')) || 0), 200);
    const item: SafetyCase = { id: `HG-CS-${max + 1}`, title, summary, evidenceIds, status: 'ready', createdAt: Date.now() };
    await caseRepo.saveCase(item);
    set((s) => ({ cases: [item, ...s.cases] }));
    await get().logEvent('Report prepared', 'reports');
    return item;
  },

  setCaseStatus: async (id, status) => {
    const current = get().cases.find((c) => c.id === id);
    if (!current) return;
    const updated = { ...current, status };
    await caseRepo.saveCase(updated);
    set((s) => ({ cases: s.cases.map((c) => (c.id === id ? updated : c)) }));
    await get().logEvent('Reporting status updated', 'updates');
  },

  toggleChecked: async (key) => {
    const done = !get().checked.has(key);
    await contactRepo.setChecked(key, done);
    set((s) => {
      const checked = new Set(s.checked);
      if (done) checked.add(key);
      else checked.delete(key);
      return { checked };
    });
  },

  wipe: async () => {
    await db.clearAll();
    photos.deleteAllPhotoFiles();
    set({ evidence: [], attachments: [], timeline: [], cases: [], contacts: [], checked: new Set() });
  },
}));
