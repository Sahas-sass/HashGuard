// Builds the HTML for a PDF evidence or case report. Pure: no device APIs,
// so it can be tested. All text the person typed is HTML-escaped.
import type { Attachment, EvidenceRecord, SafetyCase } from '@/types';

export type ReportPhoto = Attachment & { dataUri?: string };
export type ReportRecord = { record: EvidenceRecord; photos: ReportPhoto[] };

export type ReportInput = {
  /** Translate function (i18next `t`). */
  t: (key: string, options?: Record<string, unknown>) => string;
  formatDate: (ms: number) => string;
  records: ReportRecord[];
  safetyCase?: SafetyCase;
  includePhotos: boolean;
  /** Labels for record types and statuses, already translated. */
  typeLabel: (r: EvidenceRecord) => string;
  statusLabel: (r: EvidenceRecord) => string;
  caseStatusLabel?: (c: SafetyCase) => string;
  now?: number;
};

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Only image data URIs may go into an <img> tag. */
const safeImage = (uri: string | undefined) => (uri && /^data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(uri) ? uri : null);

const row = (label: string, value: string, mono = false) =>
  `<tr><th>${escapeHtml(label)}</th><td${mono ? ' class="mono"' : ''}>${escapeHtml(value)}</td></tr>`;

function recordSection(input: ReportInput, { record, photos }: ReportRecord): string {
  const { t } = input;
  const shown = input.includePhotos ? photos : [];
  const omitted = photos.length - shown.length;

  const photoHtml = shown
    .map((p, i) => {
      const img = safeImage(p.dataUri);
      return `<figure>
        ${img ? `<img src="${img}" alt="${escapeHtml(t('report.photoN', { n: i + 1 }))}" />` : ''}
        <figcaption>
          <strong>${escapeHtml(t('report.photoN', { n: i + 1 }))}</strong> ·
          ${escapeHtml(t('report.photoSize', { width: p.width, height: p.height, kb: Math.max(1, Math.round(p.size / 1024)) }))}<br />
          ${escapeHtml(t('report.photoHash'))}: <span class="mono">${escapeHtml(p.sha256)}</span>
        </figcaption>
      </figure>`;
    })
    .join('\n');

  return `<section class="record">
    <h2>${escapeHtml(record.title)} <span class="id">${escapeHtml(record.id)}</span></h2>
    <table>
      ${row(t('report.type'), input.typeLabel(record))}
      ${row(t('report.recorded'), input.formatDate(record.createdAt))}
      ${row(t('report.status'), input.statusLabel(record))}
      ${row(t('report.description'), record.description || '—')}
      ${row(t('report.fingerprint'), record.fingerprint ?? t('report.notCreated'), Boolean(record.fingerprint))}
    </table>
    ${photos.length ? `<h3>${escapeHtml(t('report.photos'))}</h3>` : ''}
    ${photoHtml}
    ${omitted > 0 ? `<p class="muted">${escapeHtml(t('report.photosOmitted', { count: omitted }))}</p>` : ''}
  </section>`;
}

export function buildReportHtml(input: ReportInput): string {
  const { t, safetyCase } = input;
  const title = safetyCase ? t('report.caseTitle') : t('report.title');
  const caseHtml = safetyCase
    ? `<section class="case">
        <h2>${escapeHtml(safetyCase.title)} <span class="id">${escapeHtml(safetyCase.id)}</span></h2>
        <table>
          ${row(t('report.recorded'), input.formatDate(safetyCase.createdAt))}
          ${input.caseStatusLabel ? row(t('report.status'), input.caseStatusLabel(safetyCase)) : ''}
          ${row(t('report.summary'), safetyCase.summary || '—')}
          ${row(t('report.linked'), safetyCase.evidenceIds.join(', ') || t('report.none'))}
        </table>
      </section>`
    : '';

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>
  @page { margin: 18mm 16mm; }
  body { font-family: -apple-system, Roboto, "Noto Sans", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif; color: #2B2433; font-size: 11pt; line-height: 1.45; }
  header { border-bottom: 2px solid #7452C8; padding-bottom: 8px; margin-bottom: 16px; }
  h1 { color: #493783; font-size: 18pt; margin: 0; }
  .meta { color: #6B6375; font-size: 9.5pt; margin-top: 4px; }
  h2 { color: #493783; font-size: 13pt; margin: 18px 0 6px; }
  h3 { color: #493783; font-size: 11pt; margin: 12px 0 6px; }
  .id { color: #7452C8; font-weight: normal; font-size: 10pt; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; vertical-align: top; width: 34%; color: #6B6375; font-weight: 600; padding: 4px 8px 4px 0; }
  td { padding: 4px 0; white-space: pre-wrap; word-break: break-word; }
  .mono { font-family: "Courier New", monospace; font-size: 9pt; word-break: break-all; }
  section { page-break-inside: avoid; border-top: 1px solid #ECE6F0; padding-top: 4px; }
  figure { margin: 8px 0 14px; page-break-inside: avoid; }
  img { max-width: 100%; max-height: 120mm; border: 1px solid #ECE6F0; border-radius: 6px; }
  figcaption { font-size: 9pt; color: #4E4658; margin-top: 4px; }
  .muted { color: #6B6375; font-size: 9.5pt; }
  footer { margin-top: 24px; border-top: 1px solid #ECE6F0; padding-top: 8px; font-size: 9pt; color: #6B6375; page-break-inside: avoid; }
</style>
</head>
<body>
  <header>
    <h1>${escapeHtml(title)}</h1>
    <div class="meta">${escapeHtml(t('report.generated', { date: input.formatDate(input.now ?? Date.now()) }))}</div>
    <div class="meta">${escapeHtml(t('report.privacy'))}</div>
  </header>
  ${caseHtml}
  ${input.records.map((r) => recordSection(input, r)).join('\n')}
  <footer>
    <strong>${escapeHtml(t('report.aboutTitle'))}</strong><br />
    ${escapeHtml(t('report.about'))}
  </footer>
</body>
</html>`;
}
