// Storage client for phones: a local SQLite database (expo-sqlite).
// The data never leaves the device. The web preview uses client.web.ts.
//
// Encryption: in an installed build (expo-sqlite built with SQLCipher, see
// app.json) the whole database file is encrypted with a random 256-bit key.
// The key is created on first run and kept in the phone's secure storage
// (Keychain / Keystore), never in the database or in code.
// Expo Go has no SQLCipher, so there the app falls back to the plain file and
// reports `encrypted: false`, which Settings shows honestly.
import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';

import { getItem, setItem } from '@/services/secureStorage';
import { migrations } from './migrations';
import { tables, type Row, type TableName } from './schema';

/** Encrypted database (SQLCipher builds). */
export const SECURE_DB = 'hashguard-secure.db';
/** Plain database: Expo Go, and the source for a one-time migration. */
export const PLAIN_DB = 'hashguard.db';
const KEY_NAME = 'hg.db.key.v1';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let encrypted = false;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Returns the database key, creating one on first use. */
async function getKey(): Promise<string> {
  const saved = await getItem(KEY_NAME);
  if (saved && /^[0-9a-f]{64}$/.test(saved)) return saved;
  const key = toHex(Crypto.getRandomBytes(32));
  await setItem(KEY_NAME, key);
  return key;
}

async function hasSQLCipher(db: SQLite.SQLiteDatabase): Promise<boolean> {
  try {
    const row = await db.getFirstAsync<{ cipher_version?: string }>('PRAGMA cipher_version');
    return Boolean(row?.cipher_version);
  } catch {
    return false;
  }
}

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let v = current; v < migrations.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}

/**
 * Copies rows from an old plain database into the encrypted one, then
 * deletes the plain file so no unencrypted copy is left behind.
 */
async function importPlain(secure: SQLite.SQLiteDatabase): Promise<void> {
  const plain = await SQLite.openDatabaseAsync(PLAIN_DB);
  try {
    const existing = await plain.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'");
    const names = new Set(existing.map((r) => r.name));
    await secure.withTransactionAsync(async () => {
      for (const t of Object.values(tables)) {
        if (!names.has(t.name)) continue;
        const rows = await plain.getAllAsync<Row>(`SELECT * FROM "${t.name}"`);
        const cols = Object.keys(t.columns);
        for (const r of rows) {
          await secure.runAsync(
            `INSERT OR REPLACE INTO "${t.name}" (${cols.map((c) => `"${c}"`).join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
            cols.map((c) => r[c] ?? null),
          );
        }
      }
    });
  } finally {
    await plain.closeAsync();
  }
  await SQLite.deleteDatabaseAsync(PLAIN_DB);
}

async function open(): Promise<SQLite.SQLiteDatabase> {
  const secure = await SQLite.openDatabaseAsync(SECURE_DB);
  if (await hasSQLCipher(secure)) {
    const key = await getKey();
    // The key must be set before anything reads the file. It is 64 hex
    // characters (checked in getKey), so it is safe to put in the PRAGMA.
    await secure.execAsync(`PRAGMA key = "x'${key}'";`);
    // Fails here if the file cannot be decrypted with this key.
    await secure.getFirstAsync('SELECT count(*) FROM sqlite_master');
    await secure.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    const fresh = ((await secure.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0) === 0;
    await migrate(secure);
    if (fresh) await importPlain(secure);
    encrypted = true;
    return secure;
  }

  // No SQLCipher (Expo Go): use the plain database.
  await secure.closeAsync();
  await SQLite.deleteDatabaseAsync(SECURE_DB).catch(() => {});
  const db = await SQLite.openDatabaseAsync(PLAIN_DB);
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrate(db);
  encrypted = false;
  return db;
}

function getDb(): Promise<SQLite.SQLiteDatabase> {
  dbPromise ??= open().catch((e) => {
    dbPromise = null; // allow a retry on the next call
    throw e;
  });
  return dbPromise;
}

/** Whether the data on this phone is stored encrypted. */
export async function isEncrypted(): Promise<boolean> {
  await getDb();
  return encrypted;
}

// Table and column names come only from `schema.ts`, never from input, so
// interpolating them is safe; all values go through bound parameters.

export async function all(table: TableName): Promise<Row[]> {
  const t = tables[table];
  const db = await getDb();
  return db.getAllAsync<Row>(`SELECT * FROM "${t.name}" ORDER BY "${t.orderBy.column}" ${t.orderBy.direction}`);
}

export async function upsert(table: TableName, row: Row): Promise<void> {
  const t = tables[table];
  const cols = Object.keys(t.columns);
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO "${t.name}" (${cols.map((c) => `"${c}"`).join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
    cols.map((c) => row[c] ?? null),
  );
}

export async function upsertMany(table: TableName, rows: Row[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const row of rows) await upsert(table, row);
  });
}

export async function remove(table: TableName, key: string): Promise<void> {
  const t = tables[table];
  const db = await getDb();
  await db.runAsync(`DELETE FROM "${t.name}" WHERE "${t.primaryKey}" = ?`, [key]);
}

/** Deletes every row in every table (used by "Delete all my data"). */
export async function clearAll(): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const t of Object.values(tables)) await db.runAsync(`DELETE FROM "${t.name}"`);
  });
  // Reclaim the freed pages so deleted rows are not left in the file.
  await db.execAsync('VACUUM');
}
