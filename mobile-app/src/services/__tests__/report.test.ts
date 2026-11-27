/// <reference types="jest" />
import { buildReportHtml, escapeHtml, type ReportInput } from '../report';
import type { EvidenceRecord } from '@/types';

const record: EvidenceRecord = {
  id: 'HG-EV-1001',
  type: 'message',
  title: 'Message record',
  description: 'He said <script>alert("x")</script> & more',
  fingerprint: 'ab'.repeat(32),
  status: 'secured',
  createdAt: 0,
};

const photo = {
  id: 'ph1',
  evidenceId: 'HG-EV-1001',
  mimeType: 'image/jpeg',
  width: 1080,
  height: 1920,
  size: 204800,
  sha256: 'cd'.repeat(32),
  createdAt: 0,
  dataUri: 'data:image/jpeg;base64,AAAA',
};

const base = (over: Partial<ReportInput> = {}): ReportInput => ({
  t: (key, o) => (o ? `${key}:${JSON.stringify(o)}` : key),
  formatDate: () => '1 Jan 2026',
  records: [{ record, photos: [photo] }],
  includePhotos: true,
  typeLabel: () => 'Message',
  statusLabel: () => 'Secured',
  now: 0,
  ...over,
});

describe('PDF report HTML', () => {
  it('escapes everything the person typed', () => {
    const html = buildReportHtml(base());
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; more');
  });

  it('includes the record id, fingerprints and photo with its hash', () => {
    const html = buildReportHtml(base());
    expect(html).toContain('HG-EV-1001');
    expect(html).toContain('ab'.repeat(32));
    expect(html).toContain('cd'.repeat(32));
    expect(html).toContain('<img src="data:image/jpeg;base64,AAAA"');
  });

  it('leaves photos out when asked, but says how many were kept back', () => {
    const html = buildReportHtml(base({ includePhotos: false }));
    expect(html).not.toContain('<img');
    expect(html).not.toContain('cd'.repeat(32));
    expect(html).toContain('report.photosOmitted:{&quot;count&quot;:1}');
  });

  it('only allows image data URIs in <img>', () => {
    const html = buildReportHtml(base({ records: [{ record, photos: [{ ...photo, dataUri: 'javascript:alert(1)' }] }] }));
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('<img');
  });

  it('adds the case section for a case report', () => {
    const html = buildReportHtml(
      base({
        safetyCase: { id: 'HG-CS-201', title: 'Platform report', status: 'ready', summary: 'S', evidenceIds: ['HG-EV-1001'], createdAt: 0 },
      }),
    );
    expect(html).toContain('report.caseTitle');
    expect(html).toContain('HG-CS-201');
  });

  it('escapeHtml handles quotes', () => {
    expect(escapeHtml(`"'`)).toBe('&quot;&#39;');
  });
});
