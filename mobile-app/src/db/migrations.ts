// SQLite migrations, applied in order. The database's `user_version`
// records how many have run, so each runs exactly once per device.
// Never edit a shipped migration; add a new one instead.
import { tables, type TableDef } from './schema';

// `omit` keeps an old migration's table exactly as it shipped when later
// migrations add columns to the shared schema definition.
function createTable(t: TableDef, omit: string[] = []): string {
  const cols = Object.entries(t.columns)
    .filter(([name]) => !omit.includes(name))
    .map(([name, type]) => `"${name}" ${type}${name === t.primaryKey ? ' PRIMARY KEY NOT NULL' : ''}`)
    .join(', ');
  return `CREATE TABLE IF NOT EXISTS "${t.name}" (${cols});`;
}

export const migrations: string[] = [
  // 1: initial tables
  [
    createTable(tables.evidence),
    createTable(tables.timeline),
    createTable(tables.cases),
    createTable(tables.contacts, ['phone']),
    createTable(tables.checklist),
    'CREATE INDEX IF NOT EXISTS evidence_created ON evidence ("createdAt");',
    'CREATE INDEX IF NOT EXISTS timeline_created ON timeline ("createdAt");',
  ].join('\n'),
  // 2: photo attachments
  [
    createTable(tables.attachments),
    'CREATE INDEX IF NOT EXISTS attachments_evidence ON attachments ("evidenceId");',
  ].join('\n'),
  // 3: optional phone number for trusted contacts
  'ALTER TABLE contacts ADD COLUMN "phone" TEXT;',
];
