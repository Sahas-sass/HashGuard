/// <reference types="jest" />
// The encrypted path (installed app built with SQLCipher): a key is created
// in secure storage and applied before any read, and data from an older
// plain database is moved across once and the plain file deleted.

jest.mock('expo-sqlite', () => require('@/test-utils/fakeSqlite').createFakeSqlite({ cipher: true }));

const mockSecure = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'whenUnlockedThisDeviceOnly',
  getItemAsync: jest.fn(async (k: string) => mockSecure.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockSecure.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockSecure.delete(k)),
}));

import * as SQLite from 'expo-sqlite';

import type { FakeSqlite } from '@/test-utils/fakeSqlite';
import * as client from '../client';
import { migrations } from '../migrations';

const fake = SQLite as unknown as FakeSqlite;

beforeAll(() => {
  // An older install: a plain database that already holds a record.
  const plain = fake.__raw(client.PLAIN_DB);
  for (const m of migrations) plain.exec(m);
  plain.exec(`PRAGMA user_version = ${migrations.length}`);
  plain
    .prepare('INSERT INTO evidence (id, type, title, description, fingerprint, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run('HG-EV-1001', 'message', 'Old record', 'kept', null, 'draft', 5);
});

describe('encrypted SQLite client', () => {
  it('creates a random 256-bit key in secure storage and reports encryption on', async () => {
    expect(await client.isEncrypted()).toBe(true);
    const key = mockSecure.get('hg.db.key.v1');
    expect(key).toMatch(/^[0-9a-f]{64}$/);
  });

  it('sets the key before anything else touches the database', () => {
    const secure = fake.__executed.filter((s) => s.startsWith(`${client.SECURE_DB}:`));
    expect(secure[0]).toMatch(/PRAGMA key = "x'[0-9a-f]{64}'"/);
  });

  it('moves old plain data across and deletes the plain file', async () => {
    const rows = await client.all('evidence');
    expect(rows.map((r) => r.id)).toEqual(['HG-EV-1001']);
    expect(rows[0].title).toBe('Old record');
    expect(fake.__files.has(client.PLAIN_DB)).toBe(false);
  });

  it('keeps working normally afterwards', async () => {
    await client.upsert('contacts', { id: 'c1', name: 'A', relationship: 'x', prefers: 'Call', createdAt: 1 });
    expect(await client.all('contacts')).toHaveLength(1);
    await client.clearAll();
    expect(await client.all('evidence')).toEqual([]);
  });
});
