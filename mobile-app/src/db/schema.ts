// On-device data model. Each table lists its columns so the storage
// clients (SQLite on phones, localStorage in the web preview) can share
// one generic read/write layer. Column names match the JS field names.

export type ColumnType = 'TEXT' | 'INTEGER';

export type TableDef = {
  name: string;
  primaryKey: string;
  columns: Record<string, ColumnType>;
  /** Default ordering for list queries. */
  orderBy: { column: string; direction: 'ASC' | 'DESC' };
};

export const tables = {
  evidence: {
    name: 'evidence',
    primaryKey: 'id',
    columns: {
      id: 'TEXT',
      type: 'TEXT',
      title: 'TEXT',
      description: 'TEXT',
      fingerprint: 'TEXT', // SHA-256 hex, or null if not created
      status: 'TEXT', // 'secured' | 'draft'
      createdAt: 'INTEGER', // epoch ms
    },
    orderBy: { column: 'createdAt', direction: 'DESC' },
  },
  timeline: {
    name: 'timeline',
    primaryKey: 'id',
    columns: {
      id: 'TEXT',
      title: 'TEXT',
      category: 'TEXT', // 'evidence' | 'reports' | 'updates'
      createdAt: 'INTEGER',
    },
    orderBy: { column: 'createdAt', direction: 'DESC' },
  },
  cases: {
    name: 'cases',
    primaryKey: 'id',
    columns: {
      id: 'TEXT',
      title: 'TEXT',
      status: 'TEXT', // 'ready' | 'awaiting' | 'resolved'
      summary: 'TEXT',
      evidenceIds: 'TEXT', // JSON array of evidence ids
      createdAt: 'INTEGER',
    },
    orderBy: { column: 'createdAt', direction: 'DESC' },
  },
  contacts: {
    name: 'contacts',
    primaryKey: 'id',
    columns: {
      id: 'TEXT',
      name: 'TEXT',
      relationship: 'TEXT',
      prefers: 'TEXT', // 'Call' | 'Message'
      phone: 'TEXT', // optional, E.164 (e.g. +94771234567); added in migration 3
      createdAt: 'INTEGER',
    },
    orderBy: { column: 'createdAt', direction: 'ASC' },
  },
  /**
   * Photos attached to evidence records. Only details live here; the image
   * itself is an AES-GCM encrypted file in the app's private folder.
   */
  attachments: {
    name: 'attachments',
    primaryKey: 'id',
    columns: {
      id: 'TEXT',
      evidenceId: 'TEXT',
      mimeType: 'TEXT',
      width: 'INTEGER',
      height: 'INTEGER',
      size: 'INTEGER', // bytes of the original file
      sha256: 'TEXT', // SHA-256 hex of the original file
      createdAt: 'INTEGER',
    },
    orderBy: { column: 'createdAt', direction: 'ASC' },
  },
  /** Ticked items in checklists, e.g. "plan:0" or "privacy:3". */
  checklist: {
    name: 'checklist',
    primaryKey: 'key',
    columns: {
      key: 'TEXT',
      done: 'INTEGER', // 1 = ticked
    },
    orderBy: { column: 'key', direction: 'ASC' },
  },
} as const satisfies Record<string, TableDef>;

export type TableName = keyof typeof tables;

export type Row = Record<string, string | number | null>;
