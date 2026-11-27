// Zustand store: trusted contacts. In memory only for the frontend
// prototype; persistence to the local database comes later.
import { create } from 'zustand';

import { sampleContacts, type TrustedContact } from '@/data/sampleContacts';

type ContactsState = {
  contacts: TrustedContact[];
  add: (contact: Omit<TrustedContact, 'id'>) => void;
  remove: (id: string) => void;
};

export const useContactsStore = create<ContactsState>((set) => ({
  contacts: sampleContacts,
  add: (contact) =>
    set((s) => ({ contacts: [...s.contacts, { ...contact, id: `c${Date.now()}` }] })),
  remove: (id) => set((s) => ({ contacts: s.contacts.filter((c) => c.id !== id) })),
}));
