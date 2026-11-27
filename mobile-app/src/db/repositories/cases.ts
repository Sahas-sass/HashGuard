// Repository: cases (prepared reports and their self-tracked status).
import * as db from '../client';
import type { Row } from '../schema';
import type { SafetyCase } from '@/types';

const toCase = (r: Row): SafetyCase => {
  let evidenceIds: string[] = [];
  try {
    evidenceIds = JSON.parse(String(r.evidenceIds ?? '[]'));
  } catch {
    evidenceIds = [];
  }
  return {
    id: String(r.id),
    title: String(r.title),
    status: r.status as SafetyCase['status'],
    summary: String(r.summary ?? ''),
    evidenceIds,
    createdAt: Number(r.createdAt),
  };
};

export async function listCases(): Promise<SafetyCase[]> {
  return (await db.all('cases')).map(toCase);
}

export async function saveCase(c: SafetyCase): Promise<void> {
  await db.upsert('cases', { ...c, evidenceIds: JSON.stringify(c.evidenceIds) });
}

export async function deleteCase(id: string): Promise<void> {
  await db.remove('cases', id);
}
