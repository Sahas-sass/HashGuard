// Shared TypeScript types for data stored on the device.

export type EvidenceType = 'message' | 'profile' | 'incident' | 'link';
export type EvidenceStatus = 'secured' | 'draft';

export type EvidenceRecord = {
  id: string;
  type: EvidenceType;
  title: string;
  description: string;
  /** SHA-256 hex of the record, or null if no fingerprint was made. */
  fingerprint: string | null;
  status: EvidenceStatus;
  createdAt: number;
};

export type TimelineCategory = 'evidence' | 'reports' | 'updates';

export type TimelineEvent = {
  id: string;
  title: string;
  category: TimelineCategory;
  createdAt: number;
};

export type CaseStatus = 'ready' | 'awaiting' | 'resolved';

export type SafetyCase = {
  id: string;
  title: string;
  status: CaseStatus;
  summary: string;
  evidenceIds: string[];
  createdAt: number;
};

export type ContactPreference = 'Call' | 'Message';

export type TrustedContact = {
  id: string;
  name: string;
  relationship: string;
  prefers: ContactPreference;
  createdAt: number;
};
