// PostgreSQL connection pool. pg reads PGHOST, PGPORT, PGUSER, PGPASSWORD and
// PGDATABASE from the environment that config.ts loads.
import pg from 'pg';

import './config.ts';

export const pool = new pg.Pool({ max: 10 });

export async function query<T extends pg.QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  const result = await pool.query<T>(text, params);
  return result.rows;
}
