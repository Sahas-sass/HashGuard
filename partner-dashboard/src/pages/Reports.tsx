// Reports & Cases (Figma 12:2427). Fictional reference IDs and permitted
// metadata only; status labels are simulated, not real submissions.
import { useMemo, useState } from 'react';

import { Badge, Button, Card, DataTable, FilterButton, PageIntro, PrivacyStrip, SearchField } from '../components/ui';
import { caseRows, statusSummary, type CaseRow, type ReportStatus } from '../data/sample';
import './pages.css';

const statuses: ReportStatus[] = ['Awaiting review', 'In progress', 'Receipt confirmed', 'Awaiting response', 'Resolved'];

export function Reports() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | ReportStatus>('all');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return caseRows.filter(
      (r) => (status === 'all' || r.status === status) && (!q || `${r.ref} ${r.category}`.toLowerCase().includes(q)),
    );
  }, [query, status]);

  return (
    <>
      <PageIntro
        eyebrow="Authorized status view"
        title="Reports & Cases"
        description="Monitor permitted metadata and confirmed status events. Original source evidence is never available here."
        actions={
          <Button variant="outline" icon="download">
            Export anonymized summary
          </Button>
        }
      />

      <div className="grid status-grid">
        {statusSummary.map((s) => (
          <div key={s.label} className="card status-card">
            <Badge tone={s.tone}>{s.label}</Badge>
            <p className="status-card__value">{s.value}</p>
            <p className="status-card__note">Simulated status data</p>
          </div>
        ))}
      </div>

      <Card className="mt">
        <div className="toolbar">
          <SearchField placeholder="Search reference ID or category" value={query} onChange={setQuery} />
          <FilterButton />
          <label className="visually-hidden" htmlFor="status-filter">
            Status
          </label>
          <select
            id="status-filter"
            className="select"
            value={status}
            onChange={(e) => setStatus(e.target.value as 'all' | ReportStatus)}
          >
            <option value="all">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <DataTable<CaseRow>
          caption="Reports and cases"
          rows={rows}
          rowKey={(r) => r.ref}
          chevron
          columns={[
            { header: 'Reference ID', cell: (r) => r.ref, strong: true },
            { header: 'Report category', cell: (r) => r.category },
            { header: 'Channel', cell: (r) => r.channel },
            { header: 'Received', cell: (r) => r.received },
            {
              header: 'Current status',
              cell: (r) => <Badge tone={r.status === 'Resolved' ? 'success' : 'brand'}>{r.status}</Badge>,
            },
            { header: 'Authorized team', cell: (r) => r.team },
            { header: 'Updated', cell: (r) => r.updated },
          ]}
        />
        {rows.length === 0 ? <p className="empty">No reports match these filters.</p> : null}
      </Card>

      <PrivacyStrip>
        This table contains fictional reference IDs and non-identifying metadata only. No victim names, contact details,
        conversations, or sensitive previews are shown.
      </PrivacyStrip>
    </>
  );
}
