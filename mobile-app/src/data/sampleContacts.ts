// Fictional sample data for the frontend prototype. No real people.

export type ContactPreference = 'Call' | 'Message';

export type TrustedContact = {
  id: string;
  name: string;
  relationship: string;
  prefers: ContactPreference;
};

export const sampleContacts: TrustedContact[] = [
  { id: 'c1', name: 'Maya Perera', relationship: 'Aunt', prefers: 'Call' },
  { id: 'c2', name: 'Nimal Silva', relationship: 'Teacher', prefers: 'Message' },
];
