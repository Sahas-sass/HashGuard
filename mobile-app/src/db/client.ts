// Storage client for phones: a local SQLite database (expo-sqlite).
// The data never leaves the device. The web preview uses client.web.ts.
import * as SQLite from 'expo-sqlite';

import { migrations } from './migrations';
import { tables, type Row, type TableName } from './schema';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('hashguard.db');
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let v = current; v < migrations.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
  return db;
}

function getDb(): Promise<SQLite.SQLiteDatabase> {
  dbPromise ??= open().catch((e) => {
    dbPromise = null; // allow a retry on the next call
    throw e;
  });
  return dbPromise;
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
