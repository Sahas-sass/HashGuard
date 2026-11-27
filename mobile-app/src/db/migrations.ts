// SQLite migrations, applied in order. The database's `user_version`
// records how many have run, so each runs exactly once per device.
// Never edit a shipped migration; add a new one instead.
import { tables, type TableDef } from './schema';

function createTable(t: TableDef): string {
  const cols = Object.entries(t.columns)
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
    createTable(tables.contacts),
    createTable(tables.checklist),
    'CREATE INDEX IF NOT EXISTS evidence_created ON evidence ("createdAt");',
    'CREATE INDEX IF NOT EXISTS timeline_created ON timeline ("createdAt");',
  ].join('\n'),
  // 2: photo attachments
  [
    createTable(tables.attachments),
    'CREATE INDEX IF NOT EXISTS attachments_evidence ON attachments ("evidenceId");',
  ].join('\n'),
];
