// Activity & Audit Logs (Figma 12:7429): the organization's append-only audit
// log from the API, with search, filters, date range, paging and a signed CSV
// export. Organization Admins only.
import { useEffect, useState } from 'react';

import { Icon } from '../components/Icon';
import { Badge, Button, Card, DataTable, LoadState, PageIntro, Pager, PrivacyStrip, SearchField } from '../components/ui';
import { formatDateTime } from '../format';
import { errorMessage, useApi } from '../useApi';
import './pages.css';

type AuditEvent = {
  id: string;
  event: string;
  role: string;
  category: string;
  result: 'Success' | 'Blocked';
  createdAt: string;
};

type AuditPage = { events: AuditEvent[]; total: number; page: number; pageSize: number; categories: string[] };

export function AuditLogs() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [result, setResult] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  // Search after typing pauses, not on every key.
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const filters = new URLSearchParams(Object.entries({ q, category, result, from, to }).filter(([, v]) => v));
  const log = useApi<AuditPage>(`/audit?${filters}&page=${page}`);
  const setFilter = (set: (v: string) => void) => (e: { target: { value: string } }) => {
    set(e.target.value);
    setPage(1);
  };
  const filtered = filters.toString() !== '';

  return (
    <>
      <PageIntro
        eyebrow="Organization admin"
        title="Activity & Audit Logs"
        description="A tamper-aware record of access, settings, status changes, and aggregate exports."
        actions={
          <a className="btn btn--outline" href={`/api/audit/export?${filters}`} download>
            <Icon name="download" />
            Export audit log
          </a>
        }
      />

      <Card>
        <div className="toolbar">
          <SearchField placeholder="Search audit events" value={search} onChange={setSearch} />
          <select className="select" aria-label="Filter by category" value={category} onChange={setFilter(setCategory)}>
            <option value="">All categories</option>
            {log.data?.categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select className="select" aria-label="Filter by result" value={result} onChange={setFilter(setResult)}>
            <option value="">All results</option>
            <option>Success</option>
            <option>Blocked</option>
          </select>
          <span className="date-range">
            <input type="date" aria-label="From date" value={from} max={to || undefined} onChange={setFilter(setFrom)} />
            to
            <input type="date" aria-label="To date" value={to} min={from || undefined} onChange={setFilter(setTo)} />
          </span>
          {filtered || search ? (
            <Button
              variant="ghost"
              onClick={() => {
                setSearch('');
                setQ('');
                setCategory('');
                setResult('');
                setFrom('');
                setTo('');
                setPage(1);
              }}
            >
              Clear
            </Button>
          ) : null}
        </div>

        {log.error || !log.data ? (
          <LoadState loading={log.loading} error={log.error && errorMessage(log.error)} onRetry={log.reload} />
        ) : (
          <>
            <DataTable<AuditEvent>
              caption="Audit events"
              rows={log.data.events}
              rowKey={(r) => r.id}
              empty={filtered ? 'No audit events match these filters.' : 'No audit events yet.'}
              columns={[
                { header: 'Event', cell: (r) => r.event, strong: true },
                { header: 'User role', cell: (r) => r.role },
                { header: 'Timestamp', cell: (r) => formatDateTime(r.createdAt) },
                { header: 'Action category', cell: (r) => r.category },
                {
                  header: 'Result',
                  cell: (r) => <Badge tone={r.result === 'Success' ? 'success' : 'danger'}>{r.result}</Badge>,
                },
              ]}
            />
            <Pager page={log.data.page} pageSize={log.data.pageSize} total={log.data.total} onPage={setPage} />
          </>
        )}
      </Card>

      <PrivacyStrip>
        Audit logs never expose passwords, authentication tokens, private evidence, or unnecessary personal information.
        Exports are signed, so any later change to the file can be detected.
      </PrivacyStrip>
    </>
  );
}
