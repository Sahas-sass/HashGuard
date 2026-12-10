// Help center articles for partner staff.

export type Article = { title: string; body: string[] };
export type Topic = { key: string; icon: string; title: string; body: string; articles: Article[] };

export const topics: Topic[] = [
  {
    key: 'start',
    icon: 'graduation',
    title: 'Getting started',
    body: 'Partner access, navigation, and first steps',
    articles: [
      {
        title: 'Signing in and staying signed in',
        body: [
          'Sign in with the work email your Organization Admin invited. Choose “Keep me signed in” only on a device you alone use.',
          'You are signed out after 30 minutes without activity, and after 8 hours in any case (7 days with “Keep me signed in”). Five wrong passwords lock the email for 15 minutes.',
        ],
      },
      {
        title: 'Choosing the reporting period',
        body: [
          'The period picker in the top bar sets the window for the Dashboard, Threat Intelligence, Geographic Insights and Safety Programs. It starts at your organization’s default, which an Organization Admin sets in Settings.',
        ],
      },
      {
        title: 'What each role can do',
        body: [
          'Organization Admins manage the team, organization profile, settings and audit log. Program Coordinators and Education Officers run campaigns. Response Liaisons update and hand over cases. Viewers see aggregate analytics and resources only.',
          'The sidebar only shows pages your role can use, and the server checks your role on every request.',
        ],
      },
    ],
  },
  {
    key: 'reports',
    icon: 'doc',
    title: 'Reports & statuses',
    body: 'Understand permitted data and confirmations',
    articles: [
      {
        title: 'What a case contains',
        body: [
          'A case holds a random reference ID, a concern category, a platform type, how it arrived and its status history. It never holds images, messages, names, phone numbers or locations: evidence stays encrypted on the reporter’s phone.',
        ],
      },
      {
        title: 'Updating a case and handing it over',
        body: [
          'Open a case from Reports & Cases and choose its next status with a note from the fixed list. Notes are fixed phrases so no personal details can be typed in.',
          'To hand a case to Sri Lanka CERT, the National Child Protection Authority or the Police, choose “Submitted to authority” and the authority. When they confirm receipt, move it to “Awaiting external response”.',
        ],
      },
    ],
  },
  {
    key: 'analytics',
    icon: 'chart',
    title: 'Analytics & exports',
    body: 'Build privacy-safe organization reports',
    articles: [
      {
        title: 'Why some numbers show “<5”',
        body: [
          'Any count below 5 is hidden on the server before it reaches your browser, so nobody can be singled out from a small group. When hiding one number would let it be worked out from a total, a second small number is hidden too.',
          'Gaps in a line chart mean that period had fewer than 5 reports. Choose a longer period to see more.',
        ],
      },
      {
        title: 'How patterns are found',
        body: [
          'A pattern is a concern category on a platform type. It is “Emerging” when reports rose by half or more compared with the previous period of the same length, and “Monitoring” when they rose by a fifth or more.',
        ],
      },
      {
        title: 'Signed exports',
        body: [
          'Exports are CSV files whose last line is a signature over every line above it. Your HashGuard administrator can confirm a file was not edited with “npm run verify-export”. Every export is recorded in the audit log.',
        ],
      },
    ],
  },
  {
    key: 'privacy',
    icon: 'shield-check',
    title: 'Privacy & security',
    body: 'Data handling, roles, and audit records',
    articles: [
      {
        title: 'What HashGuard never collects',
        body: [
          'The portal receives a category, a platform type and a province for each report. No images, image hashes, messages, names, contact details, schools or exact places are ever sent to partners.',
        ],
      },
      {
        title: 'The audit log',
        body: [
          'Sign-ins, failed and blocked attempts, setting changes, case updates and exports are written to an append-only audit log that cannot be edited or deleted. Organization Admins can search and export it.',
        ],
      },
      {
        title: 'If you think an account is compromised',
        body: [
          'Change your password from your profile; this signs out every other session. Check Active sessions for devices you do not recognise, and tell your Organization Admin, who can disable the account at once.',
        ],
      },
    ],
  },
];
