// Storage client for the web preview. expo-sqlite on web needs a
// WebAssembly worker and cross-origin isolation headers, so the browser
// preview keeps the same tables as JSON in localStorage instead.
// Same exports as client.ts; phones always use real SQLite.
import { tables, type Row, type TableName } from './schema';

const key = (table: TableName) => `hg.db.${table}`;

function read(table: TableName): Row[] {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(key(table)) ?? '[]') as Row[];
  } catch {
    return [];
  }
}

function write(table: TableName, rows: Row[]): void {
  globalThis.localStorage?.setItem(key(table), JSON.stringify(rows));
}

function pick(table: TableName, row: Row): Row {
  return Object.fromEntries(Object.keys(tables[table].columns).map((c) => [c, row[c] ?? null]));
}

export async function all(table: TableName): Promise<Row[]> {
  const { column, direction } = tables[table].orderBy;
  const sign = direction === 'ASC' ? 1 : -1;
  return read(table).sort((a, b) => {
    const x = a[column] ?? '';
    const y = b[column] ?? '';
    return x < y ? -sign : x > y ? sign : 0;
  });
}

export async function upsert(table: TableName, row: Row): Promise<void> {
  const pk = tables[table].primaryKey;
  const rows = read(table).filter((r) => r[pk] !== row[pk]);
  rows.push(pick(table, row));
  write(table, rows);
}

export async function upsertMany(table: TableName, rows: Row[]): Promise<void> {
  for (const row of rows) await upsert(table, row);
}

export async function remove(table: TableName, keyValue: string): Promise<void> {
  const pk = tables[table].primaryKey;
  write(table, read(table).filter((r) => r[pk] !== keyValue));
}

export async function clearAll(): Promise<void> {
  for (const t of Object.keys(tables) as TableName[]) globalThis.localStorage?.removeItem(key(t));
}

/** The browser preview never encrypts (it is for demos only). */
export async function isEncrypted(): Promise<boolean> {
  return false;
}
