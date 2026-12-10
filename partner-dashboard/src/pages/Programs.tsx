// Safety Programs (Figma 12:3964): the organization's campaigns and the
// awareness sessions held for them. Session counts only, no attendee names.
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { chartAxis, type Trend } from '../analytics';
import { api } from '../api';
import { useAuth } from '../auth';
import { Legend, LineChart, lineColors } from '../components/charts';
import { Icon } from '../components/Icon';
import { Alert, Badge, Button, Card, CardHeader, DataTable, LoadState, Modal, PageIntro, StatCard, type BadgeTone } from '../components/ui';
import { formatDate } from '../format';
import { periodLabel, usePeriod } from '../period';
import { errorMessage, fieldErrors, useApi } from '../useApi';
import './pages.css';
import './dashboard.css';

type Campaign = {
  id: string;
  title: string;
  category: string;
  startsOn: string | null;
  endsOn: string | null;
  audiences: string[];
  languages: string[];
  resources: { id: string; title: string }[];
  status: 'draft' | 'published' | 'completed';
  phase: 'Upcoming' | 'Running' | 'Ended' | null;
  sessions: number;
  participants: number;
};

type Summary = {
  period: { days: number };
  stats: { sessions: number; institutions: number; modules: number; participants: number; upcoming: number };
  trend: Trend;
  upcoming: Campaign[];
};

type Options = { institutionTypes: string[] };

const seriesColors = [lineColors[0], lineColors[2]];

const statusLabel = (c: Campaign) => (c.status === 'draft' ? 'Draft' : c.status === 'completed' ? 'Completed' : (c.phase ?? 'Published'));
const statusTone = (c: Campaign): BadgeTone =>
  c.status === 'draft' ? 'neutral' : c.status === 'completed' ? 'success' : c.phase === 'Upcoming' ? 'info' : c.phase === 'Ended' ? 'warning' : 'brand';

const shortDate = (iso: string | null) => (iso ? formatDate(iso).replace(/(\d+ \w{3})\w* (\d{4})/, '$1 $2') : 'Not set');

export function Programs() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const { days } = usePeriod();
  const summary = useApi<Summary>(`/campaigns/summary?days=${days}`);
  const list = useApi<{ campaigns: Campaign[] }>('/campaigns');
  const [open, setOpen] = useState<Campaign | null>(null);
  const [logFor, setLogFor] = useState<Campaign | 'pick' | null>(null);
  const canManage = can('campaigns.manage');
  const data = summary.data;

  const reloadAll = () => {
    summary.reload();
    list.reload();
  };

  const tools = [
    { icon: 'megaphone', title: 'Create Awareness Campaign', body: 'Plan audience, language, and resources', to: '/campaigns/new', manage: true },
    { icon: 'book', title: 'Browse Resource Library', body: 'Use reviewed educational modules', to: '/resources', manage: false },
    { icon: 'check-circle', title: 'Log an Awareness Session', body: 'Record a non-identifying session count', to: null, manage: true },
  ].filter((t) => canManage || !t.manage);

  return (
    <>
      <PageIntro
        eyebrow="Prevention programs"
        title="Safety Programs"
        description="Coordinate community awareness using anonymized insights and trusted educational resources."
        actions={
          canManage ? (
            <Button icon="plus" onClick={() => navigate('/campaigns/new')}>
              Create campaign
            </Button>
          ) : undefined
        }
      />

      {!data ? (
        <LoadState loading={summary.loading} error={summary.error && errorMessage(summary.error)} onRetry={summary.reload} />
      ) : (
        <>
          <div className="grid grid--stats">
            <StatCard icon="graduation" value={data.stats.sessions} label={`Awareness sessions · ${periodLabel(days).toLowerCase()}`} />
            <StatCard icon="building" value={data.stats.institutions} label="Participating institutions" />
            <StatCard icon="book" value={data.stats.modules} label="Modules completed" />
            <StatCard icon="calendar" value={data.stats.upcoming} label="Upcoming campaigns" />
          </div>

          <div className="split">
            <Card>
              <CardHeader title="Program activity" subtitle={`Participants and module completions · ${data.stats.participants} participants in this period.`} />
              <div className="chart-head">
                <Legend items={data.trend.series.map((s, i) => ({ label: s.name, color: seriesColors[i] }))} />
                <span className="chart-hint">Hover for values</span>
              </div>
              <LineChart {...chartAxis(data.trend)} series={data.trend.series} colors={seriesColors} height={220} unit="" ariaLabel="Program activity" />
            </Card>

            <Card>
              <CardHeader title="Current & upcoming campaigns" />
              {data.upcoming.length === 0 ? <p className="empty">No published campaigns are running or coming up.</p> : null}
              {data.upcoming.map((c) => {
                const d = c.startsOn ? new Date(`${c.startsOn}T00:00:00+05:30`) : null;
                return (
                  <button key={c.id} type="button" className="list-row quick-action" onClick={() => setOpen(c)}>
                    <span className="date-tile">
                      <strong>{d ? String(d.getDate()).padStart(2, '0') : '–'}</strong>
                      <span>{d ? d.toLocaleString('en-GB', { month: 'short', timeZone: 'Asia/Colombo' }) : ''}</span>
                    </span>
                    <span className="list-row__body">
                      <span className="security-row__title">{c.title}</span>
                      <span className="list-row__meta">
                        {c.phase} · {c.audiences.join(', ')} · {c.languages.join(' / ')}
                      </span>
                    </span>
                    <Icon name="chevron-right" color="var(--text-subtle)" />
                  </button>
                );
              })}
            </Card>
          </div>
        </>
      )}

      <Card className="mt">
        <CardHeader title="All campaigns" subtitle="Drafts are visible to your team only. Select a campaign to manage it." />
        {!list.data ? (
          <LoadState loading={list.loading} error={list.error && errorMessage(list.error)} onRetry={list.reload} />
        ) : (
          <DataTable<Campaign>
            caption="Campaigns"
            rows={list.data.campaigns}
            rowKey={(c) => c.id}
            chevron
            onRowClick={setOpen}
            rowLabel={(c) => `Open campaign ${c.title}`}
            empty="No campaigns yet."
            columns={[
              { header: 'Campaign', cell: (c) => c.title, strong: true },
              { header: 'Category', cell: (c) => c.category },
              { header: 'Dates', cell: (c) => `${shortDate(c.startsOn)} – ${shortDate(c.endsOn)}` },
              { header: 'Audience', cell: (c) => c.audiences.join(', ') },
              { header: 'Sessions', cell: (c) => c.sessions },
              { header: 'Status', cell: (c) => <Badge tone={statusTone(c)}>{statusLabel(c)}</Badge> },
            ]}
          />
        )}
      </Card>

      <div className="grid grid--3 mt">
        {tools.map((t) => (
          <Card key={t.title} className="topic-card">
            <span className="icon-tile">
              <Icon name={t.icon} color="var(--primary)" />
            </span>
            <h3 className="topic-card__title">{t.title}</h3>
            <p className="topic-card__body">{t.body}</p>
            {t.to ? (
              <Link to={t.to} className="text-link topic-card__link">
                Open tool
                <Icon name="arrow-right" size={16} />
              </Link>
            ) : (
              <button type="button" className="text-link topic-card__link" onClick={() => setLogFor('pick')}>
                Open tool
                <Icon name="arrow-right" size={16} />
              </button>
            )}
          </Card>
        ))}
      </div>

      {open ? (
        <CampaignDialog
          campaign={open}
          canManage={canManage}
          onChanged={(c) => {
            setOpen(c);
            reloadAll();
          }}
          onDeleted={() => {
            setOpen(null);
            reloadAll();
          }}
          onLog={() => {
            setLogFor(open);
            setOpen(null);
          }}
          onEdit={() => navigate('/campaigns/new', { state: { edit: open } })}
          onClose={() => setOpen(null)}
        />
      ) : null}
      {logFor ? (
        <SessionDialog
          campaign={logFor === 'pick' ? null : logFor}
          campaigns={(list.data?.campaigns ?? []).filter((c) => c.status !== 'draft')}
          onClose={(saved) => {
            setLogFor(null);
            if (saved) reloadAll();
          }}
        />
      ) : null}
    </>
  );
}

function CampaignDialog({
  campaign: c,
  canManage,
  onChanged,
  onDeleted,
  onLog,
  onEdit,
  onClose,
}: {
  campaign: Campaign;
  canManage: boolean;
  onChanged: (c: Campaign) => void;
  onDeleted: () => void;
  onLog: () => void;
  onEdit: () => void;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const act = async (action: string) => {
    setBusy(action);
    setError('');
    try {
      if (action === 'delete') {
        await api(`/campaigns/${c.id}`, { method: 'DELETE' });
        onDeleted();
      } else onChanged(await api<Campaign>(`/campaigns/${c.id}`, { method: 'PATCH', body: { action } }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy('');
    }
  };

  const actions: { key: string; label: string; variant?: 'ghost' | 'danger'; show: boolean }[] = [
    { key: 'delete', label: 'Delete draft', variant: 'danger', show: c.status === 'draft' && c.sessions === 0 },
    { key: 'edit', label: 'Edit draft', variant: 'ghost', show: c.status === 'draft' },
    { key: 'unpublish', label: 'Return to draft', variant: 'ghost', show: c.status === 'published' && c.sessions === 0 },
    { key: 'log', label: 'Log a session', variant: 'ghost', show: c.status !== 'draft' },
    { key: 'complete', label: 'Mark completed', show: c.status === 'published' },
    { key: 'publish', label: 'Publish', show: c.status === 'draft' },
  ];

  return (
    <Modal
      title={c.title}
      description={`${c.category} · ${statusLabel(c)}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {canManage
            ? actions
                .filter((a) => a.show)
                .map((a) => (
                  <Button
                    key={a.key}
                    variant={a.variant === 'danger' ? 'ghost' : a.variant}
                    className={a.variant === 'danger' ? 'btn--danger' : ''}
                    disabled={!!busy}
                    onClick={() => (a.key === 'edit' ? onEdit() : a.key === 'log' ? onLog() : act(a.key))}
                  >
                    {busy === a.key ? 'Working…' : a.label}
                  </Button>
                ))
            : null}
        </>
      }
    >
      {error ? <Alert>{error}</Alert> : null}
      <dl className="policy-list">
        {[
          ['Status', <Badge key="s" tone={statusTone(c)}>{statusLabel(c)}</Badge>],
          ['Dates', `${shortDate(c.startsOn)} – ${shortDate(c.endsOn)}`],
          ['Audience', c.audiences.join(', ')],
          ['Languages', c.languages.join(', ')],
          ['Resources', c.resources.length ? c.resources.map((r) => r.title).join(', ') : 'None'],
          ['Sessions held', `${c.sessions} · ${c.participants} participants`],
        ].map(([term, value]) => (
          <div key={String(term)} className="policy-list__row">
            <dt className="list-row__meta">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {c.status === 'draft' && canManage ? <p className="list-row__meta">Set start and end dates before publishing.</p> : null}
    </Modal>
  );
}

const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(new Date());

function SessionDialog({ campaign, campaigns, onClose }: { campaign: Campaign | null; campaigns: Campaign[]; onClose: (saved?: boolean) => void }) {
  const options = useApi<Options>('/campaigns/options');
  const [form, setForm] = useState({
    campaignId: campaign?.id ?? campaigns.find((c) => c.phase === 'Running')?.id ?? '',
    heldOn: todayIso(),
    institutionType: 'School',
    institutionCode: '',
    participants: '',
    modulesCompleted: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError('');
    try {
      const { campaignId, ...rest } = form;
      await api(`/campaigns/${campaignId}/sessions`, {
        method: 'POST',
        body: { ...rest, participants: Number(rest.participants), modulesCompleted: Number(rest.modulesCompleted) },
      });
      onClose(true);
    } catch (err) {
      const fields = fieldErrors(err);
      if (Object.keys(fields).length) setErrors(fields);
      else setError(errorMessage(err));
      setBusy(false);
    }
  };

  const err = (k: string) => (errors[k] ? <span className="field__error">{errors[k]}</span> : null);

  return (
    <Modal
      title="Log an awareness session"
      description="Counts only. Use an institution code such as SCH-014, never a school or person’s name."
      onClose={() => onClose()}
      footer={
        <>
          <Button variant="ghost" onClick={() => onClose()}>
            Cancel
          </Button>
          <Button type="submit" form="session-form" disabled={busy || !form.campaignId}>
            {busy ? 'Saving…' : 'Log session'}
          </Button>
        </>
      }
    >
      <form id="session-form" className="modal-form" onSubmit={submit}>
        {error ? <Alert>{error}</Alert> : null}
        <label className="field">
          <span className="field__label">Campaign</span>
          <select className="input input--solid" value={form.campaignId} onChange={set('campaignId')} required>
            <option value="">Choose a published campaign…</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({statusLabel(c)})
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Date held</span>
          <input className="input input--solid" type="date" max={todayIso()} value={form.heldOn} onChange={set('heldOn')} required />
          {err('heldOn')}
        </label>
        <label className="field">
          <span className="field__label">Institution type</span>
          <select className="input input--solid" value={form.institutionType} onChange={set('institutionType')}>
            {(options.data?.institutionTypes ?? ['School']).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {err('institutionType')}
        </label>
        <label className="field">
          <span className="field__label">Institution code</span>
          <input
            className="input input--solid"
            placeholder="SCH-014"
            maxLength={7}
            value={form.institutionCode}
            onChange={(e) => setForm({ ...form, institutionCode: e.target.value.toUpperCase() })}
            required
          />
          {err('institutionCode')}
        </label>
        <label className="field">
          <span className="field__label">Participants</span>
          <input className="input input--solid" type="number" min={1} max={2000} value={form.participants} onChange={set('participants')} required />
          {err('participants')}
        </label>
        <label className="field">
          <span className="field__label">Modules completed</span>
          <input className="input input--solid" type="number" min={0} value={form.modulesCompleted} onChange={set('modulesCompleted')} required />
          {err('modulesCompleted')}
        </label>
      </form>
    </Modal>
  );
}
