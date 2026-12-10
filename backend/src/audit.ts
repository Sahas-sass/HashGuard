// Writes to the append-only audit log. Details must never include passwords,
// tokens or evidence.
import { query } from './db.ts';

export type AuditEntry = {
  orgId: string | null;
  actorId?: string | null;
  actorRole?: string | null;
  event: string;
  category: string;
  result?: 'Success' | 'Blocked';
  details?: Record<string, unknown>;
};

export async function audit(e: AuditEntry): Promise<void> {
  await query(
    `INSERT INTO audit_events (org_id, actor_id, actor_role, event, category, result, details)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [e.orgId, e.actorId ?? null, e.actorRole ?? null, e.event, e.category, e.result ?? 'Success', JSON.stringify(e.details ?? {})],
  );
}
