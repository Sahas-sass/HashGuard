// Threat Intelligence (Figma 12:1577). Patterns are category x platform
// groups of anonymized reports; groups below the privacy threshold are left
// out by the API.
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { campaignFor, chartAxis, type Trend } from '../analytics';
import { useAuth } from '../auth';
import { Legend, LineChart, lineColors } from '../components/charts';
import { Badge, Button, Card, CardHeader, DataTable, LoadState, Modal, PageIntro, PrivacyStrip, StatCard, type BadgeTone } from '../components/ui';
import { formatChange, formatDate, formatDay } from '../format';
import { periodLabel, usePeriod } from '../period';
import { errorMessage, useApi } from '../useApi';
import './pages.css';
import './dashboard.css';

type Pattern = {
  id: string;
  category: string;
  platform: string;
  firstObserved: string;
  lastObserved: string;
  reports: number;
  change: number | null;
  trend: 'Rising' | 'Stable' | 'Declining';
  status: 'Emerging' | 'Monitoring' | 'Observed';
};

type ThreatData = {
  period: { days: number; from: string; to: string };
  stats: { patterns: number; mostFrequentEmerging: string | null; emerging: number; volumeChange: number | null };
  trend: Trend;
  patterns: Pattern[];
  categories: string[];
  platforms: string[];
};

const trendTone: Record<Pattern['trend'], BadgeTone> = { Rising: 'danger', Stable: 'neutral', Declining: 'success' };
const statusTone: Record<Pattern['status'], BadgeTone> = { Emerging: 'danger', Monitoring: 'warning', Observed: 'brand' };

// Two series: purple + green (the validated line palette, skipping blue).
const seriesColors = [lineColors[0], lineColors[2]];

export function Threats() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const { days } = usePeriod();
  const threats = useApi<ThreatData>(`/analytics/threats?days=${days}`);
  const [category, setCategory] = useState('all');
  const [platform, setPlatform] = useState('all');
  const [status, setStatus] = useState('all');
  const [open, setOpen] = useState<Pattern | null>(null);
  const data = threats.data;

  const rows = useMemo(
    () =>
      (data?.patterns ?? []).filter(
        (p) =>
          (category === 'all' || p.category === category) &&
          (platform === 'all' || p.platform === platform) &&
          (status === 'all' || p.status === status),
      ),
    [data, category, platform, status],
  );

  const startCampaign = (topic?: string) =>
    navigate('/campaigns/new', topic ? { state: { topic, category: campaignFor[topic] } } : undefined);

  return (
    <>
      <PageIntro
        eyebrow="Anonymized intelligence"
        title="Threat Intelligence"
        description="Identify emerging digital safety patterns without exposing individual people or source evidence."
        actions={
          can('campaigns.manage') ? (
            <Button icon="megaphone-white" onClick={() => startCampaign(data?.stats.mostFrequentEmerging ?? undefined)}>
              Create initiative
            </Button>
          ) : undefined
        }
      />

      {!data ? (
        <LoadState loading={threats.loading} error={threats.error && errorMessage(threats.error)} onRetry={threats.reload} />
      ) : (
        <>
          <div className="grid grid--stats">
            <StatCard icon="pulse" value={data.stats.patterns} label="Patterns identified" />
            <StatCard
              icon="layers"
              value={<span className="stat__text">{data.stats.mostFrequentEmerging ?? 'None this period'}</span>}
              label="Most frequent emerging concern"
            />
            <StatCard icon="trend-up-alt" value={data.stats.emerging} label="Emerging trends" />
            <StatCard
              icon="bar-chart"
              value={formatChange(data.stats.volumeChange) || '—'}
              label={data.stats.volumeChange === null ? 'No earlier period to compare' : 'Reporting volume change'}
            />
          </div>

          <Card>
            <CardHeader
              title="Pattern reporting volume"
              subtitle={`All reports, and reports in emerging patterns · ${periodLabel(days).toLowerCase()}.`}
            />
            <div className="chart-head">
              <Legend items={data.trend.series.map((s, i) => ({ label: s.name, color: seriesColors[i] }))} />
              <span className="chart-hint">Gaps: fewer than 5 reports</span>
            </div>
            <LineChart
              {...chartAxis(data.trend)}
              series={data.trend.series}
              colors={seriesColors}
              height={230}
              ariaLabel="Pattern reporting volume"
            />
          </Card>

          <Card className="mt">
            <CardHeader
              title="Threat pattern analysis"
              subtitle="Concern category and platform type groups with at least 5 reports, compared with the previous period."
              actions={
                can('analytics.export') ? (
                  <a className="filter-btn" href={`/api/analytics/export?days=${days}`} download>
                    Export view
                  </a>
                ) : undefined
              }
            />
            <div className="toolbar">
              <Select label="Category" value={category} onChange={setCategory} options={data.categories} all="All categories" />
              <Select label="Platform" value={platform} onChange={setPlatform} options={data.platforms} all="All platform types" />
              <Select label="Status" value={status} onChange={setStatus} options={['Emerging', 'Monitoring', 'Observed']} all="All statuses" />
            </div>
            <DataTable<Pattern>
              caption="Threat pattern analysis"
              rows={rows}
              rowKey={(r) => r.id}
              chevron
              onRowClick={setOpen}
              rowLabel={(r) => `Open pattern ${r.id}`}
              empty="No patterns match these filters in this period."
              columns={[
                { header: 'Pattern ID', cell: (r) => r.id, strong: true },
                { header: 'Category', cell: (r) => r.category },
                { header: 'Platform type', cell: (r) => r.platform },
                { header: 'First observed', cell: (r) => formatDay(r.firstObserved) },
                { header: 'Last observed', cell: (r) => formatDay(r.lastObserved) },
                { header: 'Reports', cell: (r) => r.reports },
                {
                  header: 'Trend',
                  cell: (r) => (
                    <Badge tone={trendTone[r.trend]} icon={r.trend === 'Rising' ? 'rising' : undefined}>
                      {r.trend}
                      {r.change !== null ? ` ${formatChange(r.change)}` : ''}
                    </Badge>
                  ),
                },
                { header: 'Status', cell: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge> },
              ]}
            />
          </Card>
        </>
      )}

      <PrivacyStrip>
        Only anonymized and aggregated information is shown. Original sensitive images remain on the user’s device.
      </PrivacyStrip>

      {open ? (
        <PatternDialog
          pattern={open}
          canCampaign={can('campaigns.manage')}
          onCampaign={() => startCampaign(open.category)}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  all,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  all: string;
}) {
  return (
    <label>
      <span className="visually-hidden">{label}</span>
      <select className="select" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">{all}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

const guidance: Record<Pattern['status'], string> = {
  Emerging: 'Reports in this group rose sharply. Consider a targeted awareness campaign and share prevention resources with partner schools.',
  Monitoring: 'Reports in this group are rising. Keep watching it and check whether existing campaigns cover it.',
  Observed: 'Reports in this group are steady or falling. No new action is suggested.',
};

function PatternDialog({
  pattern,
  canCampaign,
  onCampaign,
  onClose,
}: {
  pattern: Pattern;
  canCampaign: boolean;
  onCampaign: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      title={`Pattern ${pattern.id}`}
      description={`${pattern.category} · ${pattern.platform}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {canCampaign ? (
            <Button icon="megaphone-white" onClick={onCampaign}>
              Plan a campaign
            </Button>
          ) : null}
        </>
      }
    >
      <dl className="policy-list">
        {[
          ['Status', <Badge key="s" tone={statusTone[pattern.status]}>{pattern.status}</Badge>],
          ['Reports this period', pattern.reports],
          ['Change', pattern.change === null ? 'No comparable earlier data' : `${formatChange(pattern.change)} vs previous period`],
          ['First observed', formatDate(pattern.firstObserved)],
          ['Last observed', formatDate(pattern.lastObserved)],
        ].map(([term, value]) => (
          <div key={String(term)} className="policy-list__row">
            <dt className="list-row__meta">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="field__label">Suggested response</p>
      <p className="list-row__meta">{guidance[pattern.status]}</p>
    </Modal>
  );
}
