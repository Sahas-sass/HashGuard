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

/** A photo attached to an evidence record (stored encrypted on the phone). */
export type Attachment = {
  id: string;
  evidenceId: string;
  mimeType: string;
  width: number;
  height: number;
  /** Size of the original file in bytes. */
  size: number;
  /** SHA-256 hex of the original file, made when it was added. */
  sha256: string;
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
  /** Optional phone number in E.164 form, e.g. +94771234567. */
  phone?: string | null;
  createdAt: number;
};
