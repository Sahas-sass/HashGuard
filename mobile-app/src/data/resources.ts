// Support resources shown on the Resources screen. General guidance only.

export type Resource = { id: string; title: string; body: string };

export const resources: Resource[] = [
  {
    id: 'threats',
    title: 'Understanding online threats',
    body: 'Threats can include harassment, impersonation, pressure to share images, or someone sharing your information without consent. None of it is your fault.',
  },
  {
    id: 'trusted-adult',
    title: 'Getting help from a trusted adult',
    body: 'Choose someone you feel safe with. You can start with a short message such as "Something online is worrying me, can we talk?"',
  },
  {
    id: 'reporting',
    title: 'Reporting digital abuse',
    body: 'Most platforms have a report option on profiles and messages. Keep a private record first, then report when you feel ready.',
  },
  {
    id: 'personal-info',
    title: 'Protecting personal information',
    body: 'Review who can see your profile, turn off location sharing, and use a different password for each account.',
  },
  {
    id: 'responding',
    title: 'Responding to online threats',
    body: 'You do not have to reply. Blocking, muting and keeping records are all safe choices. If you are in danger, contact local emergency services.',
  },
];
