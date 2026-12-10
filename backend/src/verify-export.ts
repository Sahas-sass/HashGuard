// Checks that a CSV exported from the dashboard (audit log, analytics or
// reports summary) has not been changed.
// Usage: npm run verify-export -- path/to/hashguard-audit.csv
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { FOOTER_PREFIX, signExport } from './csv.ts';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run verify-export -- <file.csv>');
  process.exit(2);
}
const text = readFileSync(resolve(process.env.INIT_CWD ?? '.', file), 'utf8');
const footerAt = text.lastIndexOf(FOOTER_PREFIX);
const claimed = footerAt >= 0 ? /HMAC-SHA256 of every line above: ([0-9a-f]{64})/.exec(text.slice(footerAt))?.[1] : undefined;
if (!claimed) {
  console.error('No HashGuard signature line found.');
  process.exit(1);
}
if (signExport(text.slice(0, footerAt)) === claimed) {
  console.log('Valid: this export is unchanged since HashGuard generated it.');
} else {
  console.error('INVALID: the file was changed after export, or was signed with a different JWT_SECRET.');
  process.exit(1);
}
