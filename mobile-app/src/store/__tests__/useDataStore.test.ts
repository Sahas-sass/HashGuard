/// <reference types="jest" />
// Tests for the on-device data store and repositories. The storage client
// is the localStorage version (same API as SQLite) backed by an in-memory map.

const mockMem = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => mockMem.get(k) ?? null,
  setItem: (k: string, v: string) => void mockMem.set(k, v),
  removeItem: (k: string) => void mockMem.delete(k),
};

jest.mock('@/db/client', () => jest.requireActual('@/db/client.web'));

// Photo files: the real service encrypts with native AES; here we only check
// that the store links, persists and deletes them correctly.
const mockDeletedFiles: string[] = [];
let mockWipedFiles = false;
jest.mock('@/services/attachments', () => ({
  storePhoto: jest.fn(async (evidenceId: string, p: { sha256: string }) => ({
    id: `ph_${p.sha256}`,
    evidenceId,
    mimeType: 'image/jpeg',
    width: 10,
    height: 20,
    size: 3,
    sha256: p.sha256,
    createdAt: 1,
  })),
  deletePhotoFile: jest.fn((id: string) => void mockDeletedFiles.push(id)),
  deleteAllPhotoFiles: jest.fn(() => {
    mockWipedFiles = true;
  }),
}));

import { loadDemoData } from '@/data/demo';
import { useDataStore } from '@/store/useDataStore';

const reset = () => {
  mockMem.clear();
  useDataStore.setState({ loaded: false, evidence: [], attachments: [], timeline: [], cases: [], contacts: [], checked: new Set() });
};

beforeEach(reset);

describe('evidence', () => {
  it('starts empty on a new install', async () => {
    await useDataStore.getState().load();
    const s = useDataStore.getState();
    expect(s.loaded).toBe(true);
    expect(s.evidence).toEqual([]);
    expect(s.timeline).toEqual([]);
  });

  it('saves a record, logs it on the timeline, and survives a reload', async () => {
    const { addEvidence } = useDataStore.getState();
    const rec = await addEvidence({ type: 'message', title: 'Message record', description: 'Unwanted messages', fingerprint: 'ab'.repeat(32) });
    expect(rec.id).toBe('HG-EV-1001');
    expect(rec.status).toBe('secured');

    // Simulate an app restart: clear memory, reload from storage.
    useDataStore.setState({ evidence: [], timeline: [] });
    await useDataStore.getState().load();
    const s = useDataStore.getState();
    expect(s.evidence).toHaveLength(1);
    expect(s.evidence[0]).toMatchObject({ id: 'HG-EV-1001', description: 'Unwanted messages', fingerprint: 'ab'.repeat(32) });
    expect(s.timeline.map((e) => e.title).sort()).toEqual(['Evidence record created', 'Local fingerprint created']);
  });

  it('marks records without a fingerprint as drafts and numbers ids in sequence', async () => {
    const { addEvidence } = useDataStore.getState();
    await addEvidence({ type: 'incident', title: 'Incident notes', description: 'x', fingerprint: null });
    const second = await addEvidence({ type: 'link', title: 'Link', description: 'y', fingerprint: null });
    expect(second.id).toBe('HG-EV-1002');
    expect(second.status).toBe('draft');
    expect(useDataStore.getState().evidence[0].id).toBe('HG-EV-1002'); // newest first
  });
});

describe('contacts', () => {
  it('adds, edits and removes a contact', async () => {
    const s = useDataStore.getState();
    await s.addContact({ name: 'Amaya', relationship: 'Sister', prefers: 'Call' });
    const added = useDataStore.getState().contacts[0];
    await useDataStore.getState().updateContact({ ...added, relationship: 'Cousin' });
    await useDataStore.getState().load();
    expect(useDataStore.getState().contacts[0].relationship).toBe('Cousin');

    await useDataStore.getState().removeContact(added.id);
    await useDataStore.getState().load();
    expect(useDataStore.getState().contacts).toEqual([]);
  });
});

describe('cases', () => {
  it('creates a case from a prepared report and tracks its status', async () => {
    const c = await useDataStore.getState().addCase({ title: 'Platform report', summary: 's', evidenceIds: ['HG-EV-1001'] });
    expect(c).toMatchObject({ id: 'HG-CS-201', status: 'ready', evidenceIds: ['HG-EV-1001'] });
    await useDataStore.getState().setCaseStatus(c.id, 'resolved');
    await useDataStore.getState().load();
    expect(useDataStore.getState().cases[0]).toMatchObject({ status: 'resolved', evidenceIds: ['HG-EV-1001'] });
  });
});

describe('trusted contacts', () => {
  it('keeps an optional phone number across a reload', async () => {
    await useDataStore.getState().addContact({ name: 'Maya', relationship: 'Aunt', prefers: 'Call', phone: '+94771234567' });
    await useDataStore.getState().addContact({ name: 'Nimal', relationship: 'Teacher', prefers: 'Message' });
    useDataStore.setState({ contacts: [] });
    await useDataStore.getState().load();
    expect(useDataStore.getState().contacts.map((c) => [c.name, c.phone])).toEqual([
      ['Maya', '+94771234567'],
      ['Nimal', null],
    ]);
  });
});

describe('checklists', () => {
  it('remembers ticked items across reloads', async () => {
    await useDataStore.getState().toggleChecked('plan:2');
    await useDataStore.getState().toggleChecked('privacy:0');
    await useDataStore.getState().toggleChecked('privacy:0'); // untick
    await useDataStore.getState().load();
    expect([...useDataStore.getState().checked]).toEqual(['plan:2']);
  });
});

describe('demo data and wipe', () => {
  it('loads demo data on request', async () => {
    await loadDemoData();
    await useDataStore.getState().load();
    const s = useDataStore.getState();
    expect(s.evidence).toHaveLength(2);
    expect(s.cases).toHaveLength(2);
    expect(s.contacts).toHaveLength(2);
  });

  it('"Delete all my data" removes everything from storage', async () => {
    await loadDemoData();
    await useDataStore.getState().load();
    await useDataStore.getState().wipe();
    expect([...mockMem.keys()].filter((k) => k.startsWith('hg.db.'))).toEqual([]);
    await useDataStore.getState().load();
    const s = useDataStore.getState();
    expect([s.evidence.length, s.cases.length, s.contacts.length, s.timeline.length, s.checked.size]).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('photos', () => {
  const picked = (sha: string) => ({ uri: 'file:///cache/x.jpg', mimeType: 'image/jpeg', width: 10, height: 20, size: 3, sha256: sha });

  it('links photos to a record, logs it, and survives a reload', async () => {
    const rec = await useDataStore.getState().addEvidence({ type: 'message', title: 'M', description: 'd', fingerprint: null });
    await useDataStore.getState().addPhotos(rec.id, [picked('aa'), picked('bb')]);
    useDataStore.setState({ attachments: [] });
    await useDataStore.getState().load();
    const s = useDataStore.getState();
    expect(s.attachments.map((a) => [a.evidenceId, a.sha256])).toEqual([
      [rec.id, 'aa'],
      [rec.id, 'bb'],
    ]);
    expect(s.timeline.map((e) => e.title)).toContain('Photo attached');
  });

  it('removes a photo and its encrypted file', async () => {
    const rec = await useDataStore.getState().addEvidence({ type: 'message', title: 'M', description: 'd', fingerprint: null });
    const [a] = await useDataStore.getState().addPhotos(rec.id, [picked('cc')]);
    await useDataStore.getState().removePhoto(a.id);
    expect(useDataStore.getState().attachments).toEqual([]);
    expect(mockDeletedFiles).toContain(a.id);
  });

  it('wipe also deletes every photo file', async () => {
    await useDataStore.getState().wipe();
    expect(mockWipedFiles).toBe(true);
  });
});
