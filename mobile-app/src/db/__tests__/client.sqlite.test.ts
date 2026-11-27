/// <reference types="jest" />
// Runs the phone storage client (client.ts) against a real SQLite engine:
// Node's built-in `node:sqlite`, adapted to the expo-sqlite async API.
// This checks the migrations and every SQL statement the app runs.

jest.mock('expo-sqlite', () => require('@/test-utils/fakeSqlite').createFakeSqlite({ cipher: false }));

const mockSecure = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'whenUnlockedThisDeviceOnly',
  getItemAsync: jest.fn(async (k: string) => mockSecure.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockSecure.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockSecure.delete(k)),
}));

import * as SQLite from 'expo-sqlite';

import * as client from '../client';
import { migrations } from '../migrations';
import type { FakeSqlite } from '@/test-utils/fakeSqlite';

const raw = (SQLite as unknown as FakeSqlite).__raw('hashguard.db');

describe('SQLite client', () => {
  it('uses the plain database and reports it when SQLCipher is missing (Expo Go)', async () => {
    expect(await client.isEncrypted()).toBe(false);
    expect(mockSecure.size).toBe(0); // no key is created for a plain database
  });

  it('runs every migration and records the schema version', async () => {
    await client.all('evidence'); // opens the database
    expect(raw.prepare('PRAGMA user_version').get()).toEqual({ user_version: migrations.length });
    const names = (raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as { name: string }[]).map((r) => r.name);
    expect(names).toEqual(expect.arrayContaining(['cases', 'checklist', 'contacts', 'evidence', 'timeline']));
  });

  it('adds the contact phone column without clashing with the first migration', () => {
    const cols = (raw.prepare('PRAGMA table_info(contacts)').all() as { name: string }[]).map((c) => c.name);
    expect(cols).toEqual(['id', 'name', 'relationship', 'prefers', 'createdAt', 'phone']);
  });

  it('inserts, replaces, orders and deletes rows', async () => {
    await client.upsert('evidence', { id: 'A', type: 'message', title: 'Old', description: '', fingerprint: null, status: 'draft', createdAt: 1 });
    await client.upsert('evidence', { id: 'B', type: 'link', title: 'New', description: '', fingerprint: 'f', status: 'secured', createdAt: 2 });
    await client.upsert('evidence', { id: 'A', type: 'message', title: 'Old (edited)', description: 'd', fingerprint: null, status: 'draft', createdAt: 1 });
    const rows = await client.all('evidence');
    expect(rows.map((r) => r.id)).toEqual(['B', 'A']); // newest first, no duplicate
    expect(rows[1].title).toBe('Old (edited)');

    await client.remove('evidence', 'B');
    expect((await client.all('evidence')).map((r) => r.id)).toEqual(['A']);
  });

  it('writes many rows in one transaction and wipes every table', async () => {
    await client.upsertMany('contacts', [
      { id: 'c1', name: 'A', relationship: 'x', prefers: 'Call', createdAt: 1 },
      { id: 'c2', name: 'B', relationship: 'y', prefers: 'Message', createdAt: 2 },
    ]);
    await client.upsert('checklist', { key: 'plan:0', done: 1 });
    expect(await client.all('contacts')).toHaveLength(2);

    await client.clearAll();
    for (const t of ['evidence', 'timeline', 'cases', 'contacts', 'checklist'] as const) {
      expect(await client.all(t)).toEqual([]);
    }
  });

  it('treats values as data, not SQL', async () => {
    const tricky = "x'); DROP TABLE contacts; --";
    await client.upsert('contacts', { id: 'c3', name: tricky, relationship: '', prefers: 'Call', createdAt: 3 });
    const rows = await client.all('contacts');
    expect(rows[0].name).toBe(tricky);
  });
});
