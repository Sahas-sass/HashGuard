// Sri Lankan helplines shown on the Resources screen, with tap-to-call.
//
// Every entry was checked against the source listed with it on the date in
// HELPLINES_CHECKED. Re-check them before each release: numbers change.
// Left out on purpose until a current official number is confirmed:
//   - Sri Lanka Sumithrayo (sources list several conflicting numbers)
//   - Police Computer Crime Investigation Division (numbers differ by source)
// Names and descriptions are translated under `helplines.<id>` in the locales.

export const HELPLINES_CHECKED = '2026-11-27';

export type Helpline = {
  id: 'police' | 'child' | 'women' | 'cert' | 'mentalHealth';
  /** Number to dial. */
  call: string;
  /** Optional extra ways to reach them. */
  whatsapp?: string; // E.164
  email?: string;
  /** Where the number was confirmed. */
  source: { label: string; url: string };
};

export const helplines: Helpline[] = [
  {
    id: 'police',
    call: '119',
    source: { label: 'Sri Lanka Police', url: 'https://www.police.lk/' },
  },
  {
    id: 'child',
    call: '1929',
    source: {
      label: 'National Child Protection Authority',
      url: 'https://childprotection.gov.lk/what-we-do/1929-call-centre-helpline',
    },
  },
  {
    id: 'women',
    call: '1938',
    source: {
      label: 'Ministry of Women and Child Affairs (National Committee on Women)',
      url: 'https://childwomenmin.gov.lk/index/sector/national-committee-on-women/en',
    },
  },
  {
    id: 'cert',
    call: '101',
    email: 'report@cert.gov.lk',
    source: { label: 'Sri Lanka CERT', url: 'https://cert.gov.lk/report_incident' },
  },
  {
    id: 'mentalHealth',
    call: '1926',
    whatsapp: '+94755551926',
    source: {
      label: 'National Institute of Mental Health',
      url: 'https://www.ft.lk/healthcare/Airtel-Lanka-and-National-Institute-of-Mental-Health-expand-1926-Mental-Health-Support-Line/45-739596',
    },
  },
];
