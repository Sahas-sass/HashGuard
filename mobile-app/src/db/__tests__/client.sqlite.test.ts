/// <reference types="jest" />
// Runs the phone storage client (client.ts) against a real SQLite engine:
// Node's built-in `node:sqlite`, adapted to the expo-sqlite async API.
// This checks the migrations and every SQL statement the app runs.

jest.mock('expo-sqlite', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(':memory:');
  const norm = (params: unknown[]) => (params.length === 1 && Array.isArray(params[0]) ? params[0] : params);
  const api = {
    execAsync: async (sql: string) => db.exec(sql),
    getFirstAsync: async (sql: string, ...p: unknown[]) => db.prepare(sql).get(...norm(p)) ?? null,
    getAllAsync: async (sql: string, ...p: unknown[]) => db.prepare(sql).all(...norm(p)),
    runAsync: async (sql: string, ...p: unknown[]) => db.prepare(sql).run(...norm(p)),
    withTransactionAsync: async (task: () => Promise<void>) => {
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
  return { openDatabaseAsync: async () => api, __db: db };
});

import * as SQLite from 'expo-sqlite';

import * as client from '../client';
import { migrations } from '../migrations';

const raw = (SQLite as unknown as { __db: { prepare: (s: string) => { get: () => unknown; all: () => unknown[] } } }).__db;

describe('SQLite client', () => {
  it('runs every migration and records the schema version', async () => {
    await client.all('evidence'); // opens the database
    expect(raw.prepare('PRAGMA user_version').get()).toEqual({ user_version: migrations.length });
    const names = (raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as { name: string }[]).map((r) => r.name);
    expect(names).toEqual(expect.arrayContaining(['cases', 'checklist', 'contacts', 'evidence', 'timeline']));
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
