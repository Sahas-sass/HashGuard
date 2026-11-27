// Fake expo-sqlite for tests, backed by Node's real SQLite engine
// (`node:sqlite`). Supports several named databases, close and delete, and
// can pretend to be a SQLCipher build so the encryption path can be tested.
// (Node's SQLite ignores `PRAGMA key`, so the files are not really encrypted
// here; the test checks the flow, the key handling and the data migration.)
type Statement = { get: (...p: unknown[]) => unknown; all: (...p: unknown[]) => unknown[]; run: (...p: unknown[]) => unknown };
type DatabaseSync = { exec: (sql: string) => void; prepare: (sql: string) => Statement; close: () => void };

// Required (not imported) so the app's TypeScript setup needs no Node types.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (path: string) => DatabaseSync };

const norm = (params: unknown[]) => (params.length === 1 && Array.isArray(params[0]) ? params[0] : params);

export function createFakeSqlite(options: { cipher: boolean }) {
  const files = new Map<string, DatabaseSync>();
  const executed: string[] = [];

  const file = (name: string) => {
    let db = files.get(name);
    if (!db) {
      db = new DatabaseSync(':memory:');
      files.set(name, db);
    }
    return db;
  };

  const connect = (name: string) => {
    const db = file(name);
    const api = {
      execAsync: async (sql: string) => {
        executed.push(`${name}: ${sql}`);
        db.exec(sql);
      },
      getFirstAsync: async (sql: string, ...p: unknown[]) => {
        if (/^PRAGMA cipher_version/i.test(sql)) return options.cipher ? { cipher_version: '4.6.1 community' } : null;
        return db.prepare(sql).get(...(norm(p) as never[])) ?? null;
      },
      getAllAsync: async (sql: string, ...p: unknown[]) => db.prepare(sql).all(...(norm(p) as never[])),
      runAsync: async (sql: string, ...p: unknown[]) => db.prepare(sql).run(...(norm(p) as never[])),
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
      closeAsync: async () => {},
    };
    return api;
  };

  return {
    openDatabaseAsync: async (name: string) => connect(name),
    deleteDatabaseAsync: async (name: string) => {
      files.get(name)?.close();
      files.delete(name);
    },
    /** Test helpers. */
    __files: files,
    __executed: executed,
    __raw: (name: string) => file(name),
  };
}

export type FakeSqlite = ReturnType<typeof createFakeSqlite>;
