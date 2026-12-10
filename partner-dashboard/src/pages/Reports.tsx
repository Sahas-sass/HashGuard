// Reports & Cases (Figma 12:2427). Cases assigned to your organization:
// permitted metadata and status history only, never evidence or anything
// about the person who reported.
import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';

import { api } from '../api';
import { useAuth } from '../auth';
import { Icon } from '../components/Icon';
import { Alert, Badge, Button, Card, DataTable, LoadState, Modal, PageIntro, Pager, PrivacyStrip, SearchField, type BadgeTone } from '../components/ui';
import { formatDate, formatDateTime, timeAgo } from '../format';
import { errorMessage, fieldErrors, useApi } from '../useApi';
import './pages.css';

type Status = 'awaiting_review' | 'in_progress' | 'submitted' | 'awaiting_response' | 'resolved';

type Report = {
  id: string;
  ref: string;
  category: string;
  platform: string;
  channel: string;
  status: Status;
  statusLabel: string;
  team: string;
  handoverTo: string | null;
  receivedAt: string;
  updatedAt: string;
};

type ReportList = {
  reports: Report[];
  total: number;
  page: number;
  pageSize: number;
  summary: { status: Status; label: string; value: number }[];
  statuses: Record<Status, string>;
  categories: string[];
};

type ReportDetail = Report & {
  timeline: { status: Status; statusLabel: string; note: string; by: string; at: string }[];
  next: { status: Status; label: string }[];
  notes: string[];
  authorities: string[];
  teams: string[];
};

const statusTone: Record<Status, BadgeTone> = {
  awaiting_review: 'warning',
  in_progress: 'brand',
  submitted: 'info',
  awaiting_response: 'danger',
  resolved: 'success',
};

export function Reports() {
  const { can } = useAuth();
  // The top-bar search links here with ?q=.
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const [q, setQ] = useState(params.get('q') ?? '');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);
  // A new top-bar search while already on this page.
  const urlQ = params.get('q');
  const [seenQ, setSeenQ] = useState(urlQ);
  if (urlQ !== seenQ) {
    setSeenQ(urlQ);
    if (urlQ !== null) setSearch(urlQ);
  }

  const filters = new URLSearchParams(Object.entries({ q, status, category }).filter(([, v]) => v));
  const list = useApi<ReportList>(`/reports?${filters}&page=${page}`);
  const data = list.data;

  return (
    <>
      <PageIntro
        eyebrow="Authorized status view"
        title="Reports & Cases"
        description="Monitor permitted metadata and confirmed status events. Original source evidence is never available here."
        actions={
          <a className="btn btn--outline" href="/api/reports/export" download>
            <Icon name="download" />
            Export anonymized summary
          </a>
        }
      />

      {data ? (
        <div className="grid status-grid">
          {data.summary.map((s) => (
            <button
              key={s.status}
              type="button"
              className={`card status-card${status === s.status ? ' is-active' : ''}`}
              aria-pressed={status === s.status}
              onClick={() => {
                setStatus(status === s.status ? '' : s.status);
                setPage(1);
              }}
            >
              <Badge tone={statusTone[s.status]}>{s.label}</Badge>
              <p className="status-card__value">{s.value}</p>
              <p className="status-card__note">{status === s.status ? 'Showing these · click to clear' : 'Click to filter'}</p>
            </button>
          ))}
        </div>
      ) : null}

      <Card className="mt">
        <div className="toolbar">
          <SearchField placeholder="Search reference ID or category" value={search} onChange={setSearch} />
          <label className="visually-hidden" htmlFor="status-filter">
            Status
          </label>
          <select
            id="status-filter"
            className="select"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {data
              ? Object.entries(data.statuses).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))
              : null}
          </select>
          <label className="visually-hidden" htmlFor="category-filter">
            Category
          </label>
          <select
            id="category-filter"
            className="select"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {data?.categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {!data ? (
          <LoadState loading={list.loading} error={list.error && errorMessage(list.error)} onRetry={list.reload} />
        ) : (
          <>
            <DataTable<Report>
              caption="Reports and cases"
              rows={data.reports}
              rowKey={(r) => r.id}
              chevron
              onRowClick={(r) => setOpen(r.id)}
              rowLabel={(r) => `Open case ${r.ref}`}
              empty="No cases match these filters."
              columns={[
                { header: 'Reference ID', cell: (r) => r.ref, strong: true },
                { header: 'Report category', cell: (r) => r.category },
                { header: 'Channel', cell: (r) => r.channel },
                { header: 'Received', cell: (r) => formatDate(r.receivedAt) },
                { header: 'Current status', cell: (r) => <Badge tone={statusTone[r.status]}>{r.statusLabel}</Badge> },
                { header: 'Authorized team', cell: (r) => r.team || '—' },
                { header: 'Updated', cell: (r) => timeAgo(r.updatedAt) },
              ]}
            />
            <Pager page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
          </>
        )}
      </Card>

      <PrivacyStrip>
        Reference IDs are random and non-identifying. No victim names, contact details, conversations, locations or
        sensitive previews are ever stored or shown.
      </PrivacyStrip>

      {open ? (
        <CaseDialog
          id={open}
          canUpdate={can('reports.update')}
          onChanged={list.reload}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  );
}

function CaseDialog({ id, canUpdate, onChanged, onClose }: { id: string; canUpdate: boolean; onChanged: () => void; onClose: () => void }) {
  const report = useApi<ReportDetail>(`/reports/${id}`);
  const r = report.data;
  const [form, setForm] = useState({ status: '', note: '', handoverTo: '', team: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError('');
    try {
      const next = await api<ReportDetail>(`/reports/${id}`, { method: 'PATCH', body: form });
      report.setData(next);
      setSaved(`Status changed to “${next.statusLabel}”.`);
      setForm({ status: '', note: '', handoverTo: '', team: '' });
      onChanged();
    } catch (err) {
      const fields = fieldErrors(err);
      if (Object.keys(fields).length) setErrors(fields);
      else setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      wide
      title={r ? `Case ${r.ref}` : 'Case'}
      description={r ? `${r.category} · ${r.platform} · ${r.channel}` : undefined}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {canUpdate && r?.next.length ? (
            <Button type="submit" form="case-form" disabled={busy || !form.status || !form.note}>
              {busy ? 'Saving…' : form.status === 'submitted' ? 'Hand over case' : 'Update status'}
            </Button>
          ) : null}
        </>
      }
    >
      {!r ? (
        <LoadState loading={report.loading} error={report.error && errorMessage(report.error)} onRetry={report.reload} />
      ) : (
        <div className="case">
          <div>
            <dl className="policy-list">
              {[
                ['Current status', <Badge key="s" tone={statusTone[r.status]}>{r.statusLabel}</Badge>],
                ['Received', formatDateTime(r.receivedAt)],
                ['Authorized team', r.team || 'Not assigned'],
                ['Handed over to', r.handoverTo ?? 'Not handed over'],
              ].map(([term, value]) => (
                <div key={String(term)} className="policy-list__row">
                  <dt className="list-row__meta">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            <p className="field__label">Status history</p>
            <ol className="timeline">
              {r.timeline.map((t, i) => (
                <li key={`${t.at}-${i}`}>
                  <span className={`timeline__dot timeline__dot--${statusTone[t.status]}`} />
                  <span className="list-row__body">
                    <span className="security-row__title">{t.statusLabel}</span>
                    <span className="list-row__meta">
                      {t.note} · {t.by} · {formatDateTime(t.at)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {canUpdate ? (
            <form id="case-form" className="modal-form case__form" onSubmit={submit}>
              <p className="field__label">Update this case</p>
              {saved ? <Alert tone="success">{saved}</Alert> : null}
              {error ? <Alert>{error}</Alert> : null}
              <label className="field">
                <span className="field__label">New status</span>
                <select
                  className="input input--solid"
                  value={form.status}
                  onChange={(e) => {
                    setSaved('');
                    setForm({ ...form, status: e.target.value });
                  }}
                >
                  <option value="">Choose…</option>
                  {r.next.map((n) => (
                    <option key={n.status} value={n.status}>
                      {n.label}
                    </option>
                  ))}
                </select>
                {errors.status ? <span className="field__error">{errors.status}</span> : null}
              </label>
              {form.status === 'submitted' ? (
                <label className="field">
                  <span className="field__label">Hand over to</span>
                  <select className="input input--solid" value={form.handoverTo} onChange={(e) => setForm({ ...form, handoverTo: e.target.value })}>
                    <option value="">Choose an authority…</option>
                    {r.authorities.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                  {errors.handoverTo ? <span className="field__error">{errors.handoverTo}</span> : null}
                </label>
              ) : form.status === 'in_progress' ? (
                <label className="field">
                  <span className="field__label">Team</span>
                  <select className="input input--solid" value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })}>
                    <option value="">Keep {r.team || 'unassigned'}</option>
                    {r.teams.filter((t) => t !== r.team).map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              ) : null}
              <label className="field">
                <span className="field__label">Note</span>
                <select className="input input--solid" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}>
                  <option value="">Choose a note…</option>
                  {r.notes.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <span className="list-row__meta">Fixed phrases only, so no personal details can be written here.</span>
                {errors.note ? <span className="field__error">{errors.note}</span> : null}
              </label>
            </form>
          ) : (
            <Alert tone="info">Your role can view cases. A Response Liaison or Organization Admin updates them.</Alert>
          )}
        </div>
      )}
    </Modal>
  );
}
