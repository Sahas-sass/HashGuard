// Fictional, anonymized demo data: a year of reports ending today, campaigns,
// awareness sessions, resources and notifications. A fixed random seed keeps
// the numbers the same on every reset.
import type pg from 'pg';

import {
  authorities,
  categories,
  platforms,
  provinces,
  teams,
  type Status,
} from '../src/taxonomy.ts';

/** Small seeded random generator (mulberry32). */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = random(20261211);
const pick = <T>(items: readonly T[]) => items[Math.floor(rand() * items.length)]!;
function weighted<T>(items: readonly (readonly [T, number])[]): T {
  const total = items.reduce((sum, [, w]) => sum + w, 0);
  let r = rand() * total;
  for (const [item, w] of items) {
    r -= w;
    if (r <= 0) return item;
  }
  return items[items.length - 1]![0];
}
/** Number of events in a day with the given average (Poisson). */
function poisson(mean: number) {
  const limit = Math.exp(-mean);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rand();
  } while (p > limit);
  return k - 1;
}

const DAY = 86_400_000;

// Where reports come from. Some provinces are small on purpose, so the
// dashboard has to hide their counts over short periods.
const provinceWeights = [
  ['Western Province', 38],
  ['Central Province', 13],
  ['Southern Province', 12],
  ['North Western Province', 10],
  ['Sabaragamuwa Province', 8],
  ['Eastern Province', 6],
  ['North Central Province', 5],
  ['Uva Province', 4.5],
  ['Northern Province', 3.5],
] as const satisfies readonly (readonly [(typeof provinces)[number], number])[];

const platformFor: Record<(typeof categories)[number], readonly (readonly [(typeof platforms)[number], number])[]> = {
  'Image-based abuse': [['Messaging platforms', 45], ['Social media platforms', 35], ['Online communities', 12], ['Other digital channels', 8]],
  'AI-manipulated content': [['Social media platforms', 50], ['Online communities', 25], ['Messaging platforms', 18], ['Other digital channels', 7]],
  'Online threats & blackmail': [['Messaging platforms', 60], ['Social media platforms', 28], ['Online communities', 7], ['Other digital channels', 5]],
  'Unauthorized sharing': [['Social media platforms', 40], ['Messaging platforms', 35], ['Online communities', 20], ['Other digital channels', 5]],
  'Suspicious interactions': [['Social media platforms', 42], ['Messaging platforms', 33], ['Online communities', 18], ['Other digital channels', 7]],
  'Other concerns': [['Other digital channels', 40], ['Social media platforms', 25], ['Messaging platforms', 20], ['Online communities', 15]],
};

/** Category mix on a given day; `t` runs from 0 (a year ago) to 1 (today). */
function categoryWeights(t: number, daysAgo: number) {
  // A recent wave of blackmail over messaging apps: the "emerging" pattern.
  const wave = daysAgo < 21 ? 2.2 : 1;
  return [
    ['Image-based abuse', 30],
    ['AI-manipulated content', 8 + 22 * t], // rising all year
    ['Online threats & blackmail', 15 * wave],
    ['Unauthorized sharing', 14],
    ['Suspicious interactions', 11],
    ['Other concerns', 6],
  ] as const;
}

const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRef(when: Date, used: Set<string>) {
  for (;;) {
    let code = '';
    for (let i = 0; i < 6; i++) code += REF_CHARS[Math.floor(rand() * REF_CHARS.length)];
    const ref = `HG-${String(when.getUTCFullYear()).slice(2)}-${code}`;
    if (!used.has(ref)) {
      used.add(ref);
      return ref;
    }
  }
}

export type Member = { id: string; role: string; status: string };
export type Ids = {
  safenet: string;
  schools: string;
  /** The first member with each role. */
  users: Record<string, string>;
  schoolUsers: Record<string, string>;
  members: Member[];
  schoolMembers: Member[];
};

type Event = { status: Status; note: string; at: Date; actor: 'liaison' | 'admin' | null };

/** The steps a report has gone through by now, based on its age. */
function history(received: Date, now: number): { events: Event[]; handover: string | null } {
  const age = (now - received.getTime()) / DAY;
  const events: Event[] = [{ status: 'awaiting_review', note: 'Report received', at: received, actor: null }];
  const after = (days: number) => new Date(Math.min(received.getTime() + days * DAY, now - 3_600_000));
  let handover: string | null = null;

  const r = rand();
  if (age < 3 && r < 0.7) return { events, handover };
  events.push({ status: 'in_progress', note: 'Reviewed by response team', at: after(0.4 + rand()), actor: 'liaison' });
  if (age < 8 && r < 0.6) return { events, handover };

  if (rand() < 0.45) {
    handover = pick(authorities);
    events.push({ status: 'submitted', note: 'Referred to authority', at: after(2 + rand() * 2), actor: 'liaison' });
    if (age < 7 && rand() < 0.5) return { events, handover };
    events.push({ status: 'awaiting_response', note: 'Receipt confirmed by authority', at: after(4 + rand() * 3), actor: 'liaison' });
    if (age < 30 || rand() < 0.08) return { events, handover };
    events.push({ status: 'resolved', note: 'Authority response received', at: after(12 + rand() * 15), actor: 'liaison' });
  } else {
    if (age < 9 && rand() < 0.5) return { events, handover };
    const note = rand() < 0.5 ? 'Guidance shared through the app' : 'Platform takedown requested';
    events.push({ status: 'resolved', note, at: after(3 + rand() * 6), actor: 'liaison' });
  }
  return { events, handover };
}

export async function seedReports(db: pg.Client, ids: Ids) {
  const now = Date.now();
  const used = new Set<string>();
  const reports: { ref: string; category: string; platform: string; province: string; channel: string; status: Status;
    org: string | null; team: string; handover: string | null; received: Date; updated: Date; events: Event[] }[] = [];

  for (let daysAgo = 365; daysAgo >= 0; daysAgo--) {
    const t = 1 - daysAgo / 365;
    const weekday = new Date(now - daysAgo * DAY).getUTCDay();
    const mean = (3 + 3.2 * t) * (weekday === 0 || weekday === 6 ? 1.25 : 1);
    const count = poisson(mean);
    for (let i = 0; i < count; i++) {
      const received = new Date(now - daysAgo * DAY - rand() * DAY);
      if (received.getTime() > now) continue;
      const category = weighted(categoryWeights(t, daysAgo));
      const { events, handover } = history(received, now);
      const org = weighted([[ids.safenet, 70], [ids.schools, 20], [null, 10]] as const);
      reports.push({
        ref: newRef(received, used),
        category,
        platform: weighted(platformFor[category]),
        province: weighted(provinceWeights),
        channel: rand() < 0.86 ? 'Mobile app' : 'Partner referral',
        status: events[events.length - 1]!.status,
        org,
        team: org ? (handover ? 'External liaison' : pick(teams.slice(0, 3))) : '',
        handover,
        received,
        updated: events[events.length - 1]!.at,
        events,
      });
    }
  }

  // Case updates are made by the organization's Response Liaisons.
  const liaisons = (members: Member[]) => members.filter((m) => m.role === 'response_liaison' && m.status === 'active').map((m) => m.id);
  const byOrg = new Map([[ids.safenet, liaisons(ids.members)], [ids.schools, liaisons(ids.schoolMembers)]]);
  const liaison = (org: string | null) => {
    const list = org ? byOrg.get(org) : undefined;
    return list?.length ? list[Math.floor(rand() * list.length)]! : null;
  };

  // Insert in batches with unnest, which is far faster than row by row.
  for (let i = 0; i < reports.length; i += 500) {
    const batch = reports.slice(i, i + 500);
    const { rows } = await db.query<{ id: string; ref: string }>(
      `INSERT INTO reports (ref, category, platform, province, channel, status, assigned_org_id, assigned_team,
                            handover_to, received_at, updated_at)
       SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::uuid[],
                            $8::text[], $9::text[], $10::timestamptz[], $11::timestamptz[])
       RETURNING id, ref`,
      [
        batch.map((r) => r.ref),
        batch.map((r) => r.category),
        batch.map((r) => r.platform),
        batch.map((r) => r.province),
        batch.map((r) => r.channel),
        batch.map((r) => r.status),
        batch.map((r) => r.org),
        batch.map((r) => r.team),
        batch.map((r) => r.handover),
        batch.map((r) => r.received),
        batch.map((r) => r.updated),
      ],
    );
    const idByRef = new Map(rows.map((r) => [r.ref, r.id]));
    const events = batch.flatMap((r) => r.events.map((e) => ({ ...e, reportId: idByRef.get(r.ref)!, org: r.org })));
    await db.query(
      `INSERT INTO report_events (report_id, status, note, actor_id, actor_role, created_at)
       SELECT * FROM unnest($1::uuid[], $2::text[], $3::text[], $4::uuid[], $5::text[], $6::timestamptz[])`,
      [
        events.map((e) => e.reportId),
        events.map((e) => e.status),
        events.map((e) => e.note),
        events.map((e) => (e.actor ? liaison(e.org) : null)),
        events.map((e) => (e.actor && e.org ? 'Response Liaison' : null)),
        events.map((e) => e.at),
      ],
    );
  }
  return reports.length;
}

const isoDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

type Plan = readonly [string, string, number, number, readonly string[], readonly string[], string];

// Lanka Schools Safety Network's own programs, so its admin sees a working page.
const schoolPlans: readonly Plan[] = [
  ['Digital Citizenship Week', 'Healthy relationships online', -240, 7, ['Students'], ['Sinhala', 'Tamil'], 'completed'],
  ['Prefects as Safety Champions', 'Reporting options', -120, 30, ['Students', 'Educators'], ['Sinhala'], 'completed'],
  ['Parent Evenings: Privacy at Home', 'Digital privacy', -20, 45, ['Parents'], ['Sinhala', 'Tamil'], 'published'],
  ['A/L Students and AI Fakes', 'Reporting options', 25, 14, ['Students'], ['English', 'Sinhala'], 'draft'],
];

export async function seedCampaigns(db: pg.Client, ids: Ids, resourceIds: string[]) {
  const safenet = await seedOrgCampaigns(db, ids.safenet, ids.users.program_coordinator!, safenetPlans, resourceIds);
  const schools = await seedOrgCampaigns(db, ids.schools, ids.schoolUsers.program_coordinator!, schoolPlans, resourceIds);
  return { campaigns: safenet.campaigns + schools.campaigns, sessions: safenet.sessions + schools.sessions };
}

// [title, category, start (days from today), length in days, audiences, languages, status]
const safenetPlans: readonly Plan[] = [
    ['Back to School Digital Safety', 'Digital privacy', -330, 30, ['Students', 'Educators'], ['English', 'Sinhala'], 'completed'],
    ['Know Your Reporting Options', 'Reporting options', -270, 21, ['Parents'], ['Sinhala', 'Tamil'], 'completed'],
    ['Think Before You Share', 'Healthy relationships online', -210, 28, ['Students'], ['English', 'Sinhala', 'Tamil'], 'completed'],
    ['Digital Evidence Basics for Teachers', 'Digital evidence', -150, 21, ['Educators'], ['English'], 'completed'],
    ['Deepfakes: Spot and Report', 'Reporting options', -95, 35, ['Students', 'Parents'], ['English', 'Sinhala'], 'completed'],
    ['Safer Social Spaces', 'Healthy relationships online', -40, 30, ['Students'], ['Sinhala', 'Tamil'], 'completed'],
    ['Blackmail Is Never Your Fault', 'Reporting options', -12, 40, ['Students', 'Parents'], ['English', 'Sinhala', 'Tamil'], 'published'],
    ['Privacy Settings Clinic', 'Digital privacy', 6, 14, ['Parents'], ['Tamil'], 'published'],
    ['Holiday Online Safety Week', 'Digital privacy', 14, 7, ['Students', 'Parents'], ['English', 'Sinhala'], 'published'],
    ['Teacher Response Workshop', 'Digital evidence', 30, 10, ['Educators'], ['English', 'Sinhala'], 'draft'],
];

async function seedOrgCampaigns(db: pg.Client, orgId: string, createdBy: string, plans: readonly Plan[], resourceIds: string[]) {
  const now = Date.now();

  const campaigns: { id: string; start: number; end: number }[] = [];
  for (const [title, category, start, length, aud, langs, status] of plans) {
    const startMs = now + start * DAY;
    const endMs = startMs + length * DAY;
    const chosen = resourceIds.filter(() => rand() < 0.45).slice(0, 3);
    const { rows: [c] } = await db.query<{ id: string }>(
      `INSERT INTO campaigns (org_id, title, category, starts_on, ends_on, audiences, languages, resource_ids, status,
                              created_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11) RETURNING id`,
      [orgId, title, category, isoDate(startMs), isoDate(endMs), aud, langs, chosen.length ? chosen : resourceIds.slice(0, 1),
        status, createdBy, new Date(Math.min(startMs - 20 * DAY, now - 2 * DAY))],
    );
    campaigns.push({ id: c.id, start: startMs, end: endMs });
  }

  // Sessions held during each campaign so far.
  const codes = { School: 'SCH', University: 'UNI', 'Tuition class': 'TUI', 'Community group': 'COM' } as const;
  let sessions = 0;
  for (const c of campaigns) {
    for (let day = c.start; day <= Math.min(c.end, now); day += DAY * (2 + Math.floor(rand() * 3))) {
      const type = weighted([['School', 55], ['Tuition class', 20], ['University', 10], ['Community group', 15]] as const);
      const participants = 18 + Math.floor(rand() * 60);
      await db.query(
        `INSERT INTO program_sessions (org_id, campaign_id, held_on, institution_type, institution_code, participants, modules_completed)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [orgId, c.id, isoDate(day), type, `${codes[type]}-${String(1 + Math.floor(rand() * 24)).padStart(3, '0')}`,
          participants, Math.round(participants * (0.4 + rand() * 0.5))],
      );
      sessions++;
    }
  }
  return { campaigns: campaigns.length, sessions };
}

export const resourceSeed = [
  {
    slug: 'recognizing-online-threats',
    title: 'Recognizing Online Threats',
    tag: 'Safety basics',
    audience: 'Students',
    languages: ['English', 'Sinhala'],
    minutes: 6,
    summary: 'The warning signs of grooming, sextortion and pressure tactics, and what to do first.',
    body: [
      'Most online threats follow a pattern: a stranger builds trust quickly, moves the chat to a private app, then asks for photos or personal details.',
      'Warning signs include being asked to keep the friendship secret, gifts or money offered for photos, and sudden threats to share something unless you pay or send more.',
      'If someone threatens you: stop replying, do not pay, keep the evidence on your phone with HashGuard, and tell an adult you trust. Blackmail is never your fault.',
    ],
  },
  {
    slug: 'understanding-image-based-abuse',
    title: 'Understanding Image-Based Abuse',
    tag: 'Digital dignity',
    audience: 'Educators',
    languages: ['English', 'Tamil'],
    minutes: 8,
    summary: 'What image-based abuse is, how it affects students, and how to respond without blame.',
    body: [
      'Image-based abuse is sharing, or threatening to share, intimate images of someone without their consent. It includes images created or altered with AI.',
      'Students affected often feel shame and fear of being blamed. The first response from an adult shapes whether they seek more help.',
      'Listen, believe them, and avoid asking to see the images. Help them keep evidence safely and use the reporting routes described in this library.',
    ],
  },
  {
    slug: 'protecting-digital-privacy',
    title: 'Protecting Digital Privacy',
    tag: 'Privacy',
    audience: 'All audiences',
    languages: ['English', 'Sinhala', 'Tamil'],
    minutes: 5,
    summary: 'Simple settings and habits that keep accounts, photos and locations private.',
    body: [
      'Review who can see your posts, your friends list and your profile photo on every social app you use.',
      'Turn off location sharing in photos, use a different strong password for each account, and switch on two-step verification.',
      'Before posting, ask: would I be comfortable if this was shared beyond the people I meant it for?',
    ],
  },
  {
    slug: 'safe-social-media-practices',
    title: 'Safe Social Media Practices',
    tag: 'Social safety',
    audience: 'Students',
    languages: ['English', 'Sinhala', 'Tamil'],
    minutes: 7,
    summary: 'Healthy habits for group chats, new followers and content that spreads fast.',
    body: [
      'Accept follow requests only from people you know offline. Fake profiles often copy photos from real accounts.',
      'In group chats, do not forward images of other people. Sharing an image without consent can cause serious harm and can be an offence.',
      'If you see someone being targeted, report the content on the platform and let a trusted adult know.',
    ],
  },
  {
    slug: 'understanding-reporting-options',
    title: 'Understanding Reporting Options',
    tag: 'Support',
    audience: 'Parents',
    languages: ['English', 'Sinhala'],
    minutes: 6,
    summary: 'Where families can report online abuse in Sri Lanka and what happens next.',
    body: [
      'Families can report through the HashGuard app, directly to the platform, or to Sri Lanka CERT, the National Child Protection Authority (1929) or the Police.',
      'HashGuard keeps evidence on your own phone. Only a category, platform type and province are shared with partner organizations, never the images.',
      'After a report, a partner response team reviews it and may refer it to an authority. You will see status updates in the app.',
    ],
  },
  {
    slug: 'supporting-someone-experiencing-abuse',
    title: 'Supporting Someone Experiencing Abuse',
    tag: 'Support',
    audience: 'Educators',
    languages: ['English', 'Sinhala', 'Tamil'],
    minutes: 9,
    summary: 'A calm, practical guide for the first conversation and the days after.',
    body: [
      'Find a private place, stay calm, and let them tell you in their own words. Thank them for telling you.',
      'Do not promise to keep everything secret; explain who you may need to involve and why. Agree on next steps together where you can.',
      'Follow your institution’s safeguarding policy, record only what is needed, and check in again over the following days.',
    ],
  },
  {
    slug: 'spotting-ai-manipulated-images',
    title: 'Spotting AI-Manipulated Images',
    tag: 'AI & deepfakes',
    audience: 'Students',
    languages: ['English', 'Sinhala', 'Tamil'],
    minutes: 6,
    summary: 'Why fake images look real, and what to do when one shows you.',
    body: [
      'Tools can now place a real face onto a fake body or scene in seconds. A convincing image is not proof that something happened.',
      'If a fake image of you is shared, it is not your fault. Do not reply to the person sharing it, and do not pay or send anything.',
      'Keep a record of where you saw it, report it on the platform, and use HashGuard to report it safely without sending the image.',
    ],
  },
  {
    slug: 'talking-with-teens-about-sextortion',
    title: 'Talking With Teens About Sextortion',
    tag: 'Parents',
    audience: 'Parents',
    languages: ['Sinhala', 'Tamil'],
    minutes: 8,
    summary: 'How to start the conversation early, and how to respond if it happens.',
    body: [
      'Raise the topic before anything goes wrong: explain that blackmailers often pretend to be young people and move fast.',
      'Make it clear your child can come to you whatever happened, and that you will not take their phone away for telling you.',
      'If it happens, stop all contact, do not pay, keep the evidence on the phone, and report it. Payment almost never ends the threats.',
    ],
  },
  {
    slug: 'responding-to-a-disclosure-in-class',
    title: 'Responding to a Disclosure in Class',
    tag: 'Educators',
    audience: 'Educators',
    languages: ['English', 'Sinhala'],
    minutes: 7,
    summary: 'What to do in the first five minutes when a student tells you something.',
    body: [
      'Listen without asking for details or to see images. Viewing or forwarding an intimate image of a child can itself be an offence.',
      'Tell the student they did the right thing, and explain who else needs to know to keep them safe.',
      'Write down only what was said, in their words, and pass it to your safeguarding lead the same day.',
    ],
  },
] as const;

export async function seedResources(db: pg.Client): Promise<string[]> {
  const ids: string[] = [];
  for (const [i, r] of resourceSeed.entries()) {
    const { rows: [row] } = await db.query<{ id: string }>(
      `INSERT INTO resources (slug, title, tag, audience, languages, minutes, summary, body, reviewed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, current_date - $9::int) RETURNING id`,
      [r.slug, r.title, r.tag, r.audience, r.languages, r.minutes, r.summary, r.body, 20 + i * 17],
    );
    ids.push(row.id);
  }
  return ids;
}

export async function seedNotifications(db: pg.Client, ids: Ids) {
  const now = Date.now();
  const items = [
    ['program_coordinator', 'threatAlerts', 'Rising pattern: blackmail over messaging apps', 'Reports in this category have more than doubled over the last three weeks.', '/threats', 0.2, false],
    ['program_coordinator', 'campaignUpdates', 'Campaign starting soon', '“Privacy Settings Clinic” starts in 6 days.', '/programs', 0.8, false],
    ['program_coordinator', 'teamChanges', 'Invitation sent', 'An Education Officer was invited to your organization.', '/team', 2, true],
    ['program_coordinator', 'weeklySummary', 'Your weekly summary is ready', 'Reporting volume, campaign activity and new resources for last week.', '/dashboard', 4, true],
    ['org_admin', 'teamChanges', 'Invitation waiting', 'An invitation to your organization has not been accepted yet.', '/team', 0.5, false],
    ['org_admin', 'threatAlerts', 'Rising pattern: blackmail over messaging apps', 'Reports in this category have more than doubled over the last three weeks.', '/threats', 0.2, false],
    ['org_admin', 'caseUpdates', 'Authority response received', 'Sri Lanka CERT responded on a case assigned to your organization.', '/reports', 1.5, true],
    ['response_liaison', 'caseUpdates', 'New reports to review', 'New reports were assigned to your organization today.', '/reports', 0.1, false],
    ['response_liaison', 'caseUpdates', 'Receipt confirmed', 'An authority confirmed receipt of a case you referred.', '/reports', 1.2, false],
    ['response_liaison', 'threatAlerts', 'Rising pattern: blackmail over messaging apps', 'Reports in this category have more than doubled over the last three weeks.', '/threats', 0.2, true],
    ['viewer', 'weeklySummary', 'Your weekly summary is ready', 'Reporting volume, campaign activity and new resources for last week.', '/dashboard', 4, false],
  ] as const;
  const schoolItems = [
    ['org_admin', 'caseUpdates', 'New reports to review', 'New reports were assigned to your organization this week.', '/reports', 0.6, false],
    ['org_admin', 'campaignUpdates', 'Campaign running', '“Parent Evenings: Privacy at Home” is running.', '/programs', 20, true],
    ['org_admin', 'threatAlerts', 'Rising pattern: AI-manipulated images', 'Reports of AI-manipulated content keep rising across the country.', '/threats', 2, false],
    ['program_coordinator', 'campaignUpdates', 'Draft waiting for dates', '“A/L Students and AI Fakes” needs dates before it can be published.', '/programs', 1, false],
    ['response_liaison', 'caseUpdates', 'Receipt confirmed', 'An authority confirmed receipt of a case you referred.', '/reports', 3, true],
  ] as const;
  const all = [
    ...items.map(([role, ...rest]) => [ids.users[role]!, rest] as const),
    ...schoolItems.map(([role, ...rest]) => [ids.schoolUsers[role]!, rest] as const),
  ];
  for (const [userId, [kind, title, body, link, daysAgo, read]] of all) {
    const at = new Date(now - daysAgo * DAY);
    await db.query(
      `INSERT INTO notifications (user_id, kind, title, body, link, created_at, read_at) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, kind, title, body, link, at, read ? at : null],
    );
  }
}
