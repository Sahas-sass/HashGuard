// Dashboard overview (Figma 12:199). Live aggregates from /api/analytics;
// counts below 5 arrive as null and are shown as "<5".
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth, useUser, type Permission } from '../auth';
import { BarList, DonutChart, HIDDEN, Legend, LineChart, Sparkline, lineColors } from '../components/charts';
import { Icon } from '../components/Icon';
import { ProvinceMap } from '../components/ProvinceMap';
import { Badge, Card, CardHeader, DataTable, LoadState, TextLink } from '../components/ui';
import { chartAxis, type Count, type Granularity, type Trend } from '../analytics';
import { formatChange, formatDate, formatRange, timeAgo } from '../format';
import { periodLabel, usePeriod } from '../period';
import { errorMessage, useApi } from '../useApi';
import './pages.css';
import './dashboard.css';


type Overview = {
  period: { days: number; from: string; to: string };
  updatedAt: string | null;
  kpis: {
    reported: { value: Count; change: number | null; spark: number[] };
    active: { value: number };
    resolved: { value: number; rate: number | null; spark: number[] };
    emerging: { value: number; monitoring: number };
    sessions: { value: number; institutions: number; spark: number[] };
    organizations: { value: number };
  };
  trend: Trend;
  categories: { label: string; value: Count }[];
  platforms: { label: string; value: Count; pct: number | null }[];
  topRegion: { name: string; reports: number; level: string } | null;
  regions: { name: string; level: string }[];
  activity: { activity: string; category: string; at: string; detail: string; team: string; status: string }[];
};

type Tone = 'brand' | 'warning' | 'success' | 'danger' | 'info';

const toneColor: Record<Tone, { bg: string; ink: string }> = {
  brand: { bg: '#f1edfc', ink: 'var(--primary)' },
  warning: { bg: '#fff3df', ink: 'var(--warning-ink)' },
  success: { bg: '#e8f5ed', ink: 'var(--success-ink)' },
  danger: { bg: '#fae9eb', ink: 'var(--danger-ink)' },
  info: { bg: '#e6f3fa', ink: 'var(--info-ink)' },
};

const quickActions: { icon: string; title: string; meta: string; to: string; permission?: Permission; external?: boolean }[] = [
  { icon: 'doc', title: 'View Reports', meta: 'Review permitted status data', to: '/reports', permission: 'reports.view' },
  { icon: 'sparkles', title: 'Explore Threat Insights', meta: 'See emerging aggregate patterns', to: '/threats', permission: 'threats.view' },
  { icon: 'megaphone', title: 'Create Campaign', meta: 'Plan a prevention program', to: '/campaigns/new', permission: 'campaigns.manage' },
  { icon: 'chart', title: 'Export Analytics', meta: 'Signed CSV, small counts hidden', to: '/api/analytics/export', permission: 'analytics.export', external: true },
  { icon: 'book', title: 'Resource Library', meta: 'Reviewed education materials', to: '/resources' },
];

export function Dashboard() {
  const user = useUser();
  const { can } = useAuth();
  const { days } = usePeriod();
  const [chosenG, setG] = useState<Granularity | null>(null);
  // Monthly grouping needs at least 90 days; otherwise use the server's choice.
  const g = chosenG === 'month' && days < 90 ? null : chosenG;
  const overview = useApi<Overview>(`/analytics/overview?days=${days}${g ? `&g=${g}` : ''}`);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const data = overview.data;

  return (
    <>
      <div className="dash-intro">
        <div>
          <h1 className="page-title">
            {greeting}, {user.name.split(' ')[0]}
          </h1>
          <p className="page-desc">Here’s your organization’s digital safety overview.</p>
          <p className="dash-meta">
            <span>
              <Icon name="building-sm" size={16} color="#777183" />
              {user.organization.name}
            </span>
            <span>{user.roleLabel}</span>
            {data?.updatedAt ? <span>Latest report {timeAgo(data.updatedAt).toLowerCase()}</span> : null}
          </p>
        </div>
        <div className="dash-anon">
          <Icon name="privacy-shield" color="var(--safe-ink)" />
          <span>
            <strong>All insights are anonymized</strong>
            <span>
              {periodLabel(days)}
              {data ? ` · ${formatRange(data.period.from, data.period.to)}` : ''} · counts below 5 hidden
            </span>
          </span>
        </div>
      </div>

      {!data ? (
        <LoadState loading={overview.loading} error={overview.error && errorMessage(overview.error)} onRetry={overview.reload} />
      ) : (
        <DashboardBody data={data} g={g ?? data.trend.granularity} setG={setG} can={can} days={days} />
      )}
    </>
  );
}

function DashboardBody({
  data,
  g,
  setG,
  can,
  days,
}: {
  data: Overview;
  g: Granularity;
  setG: (g: Granularity) => void;
  can: (p: Permission) => boolean;
  days: number;
}) {
  const k = data.kpis;
  const kpis: { icon: string; value: number | string; label: string; note: string; tone: Tone; spark?: number[]; trend?: number | null }[] = [
    {
      icon: 'doc-purple',
      value: k.reported.value ?? HIDDEN,
      label: 'Reported Incidents',
      note: 'Across the HashGuard network',
      tone: 'brand',
      spark: k.reported.spark,
      trend: k.reported.change,
    },
    { icon: 'search-alt', value: k.active.value, label: 'Active Reports', note: 'Open cases for your organization', tone: 'warning' },
    {
      icon: 'check-alt',
      value: k.resolved.value,
      label: 'Resolved Reports',
      note: k.resolved.rate === null ? 'Of your period reports' : `${k.resolved.rate}% of your period reports`,
      tone: 'success',
      spark: k.resolved.spark,
    },
    {
      icon: 'pulse-red',
      value: k.emerging.value,
      label: 'Emerging Patterns',
      note: k.emerging.monitoring ? `${k.emerging.monitoring} more being monitored` : 'Sharp rises vs previous period',
      tone: 'danger',
    },
    {
      icon: 'graduation-alt',
      value: k.sessions.value,
      label: 'Awareness Sessions',
      note: `Across ${k.sessions.institutions} institution${k.sessions.institutions === 1 ? '' : 's'}`,
      tone: 'brand',
      spark: k.sessions.spark,
    },
    { icon: 'building-alt', value: k.organizations.value, label: 'Organizations Engaged', note: 'Partners active in this period', tone: 'info' },
  ];
  const axis = chartAxis(data.trend);
  const top = data.topRegion;

  return (
    <>
      <div className="kpi-grid">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="card kpi">
            <span className="kpi__icon" style={{ background: toneColor[kpi.tone].bg }}>
              <Icon name={kpi.icon} color={toneColor[kpi.tone].ink} />
            </span>
            <p className="kpi__value">{kpi.value}</p>
            <p className="kpi__label">{kpi.label}</p>
            <div className="kpi__foot">
              {kpi.trend !== undefined && kpi.trend !== null ? (
                <span className="kpi__trend">
                  <Icon name="trend-up" size={13} color="#95631e" />
                  {formatChange(kpi.trend)} vs previous period
                </span>
              ) : (
                <span className="kpi__note">{kpi.note}</span>
              )}
              {kpi.spark ? (
                <Sparkline values={kpi.spark} color={kpi.tone === 'success' ? lineColors[2] : lineColors[0]} />
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div className="dash-row dash-row--trend">
        <Card>
          <CardHeader
            title="Digital Safety Trends"
            subtitle="Anonymized reporting activity over time."
            actions={
              <div className="seg" role="tablist" aria-label="Group by">
                {(['day', 'week', 'month'] as Granularity[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="tab"
                    aria-selected={g === p}
                    className={g === p ? 'is-active' : undefined}
                    disabled={p === 'month' && days < 90}
                    onClick={() => setG(p)}
                  >
                    {p === 'day' ? 'Daily' : p === 'week' ? 'Weekly' : 'Monthly'}
                  </button>
                ))}
              </div>
            }
          />
          <div className="chart-head">
            <Legend items={data.trend.series.map((s, i) => ({ label: s.name, color: lineColors[i] }))} />
            <span className="chart-hint">Gaps: fewer than 5 reports</span>
          </div>
          <LineChart
            labels={axis.labels}
            series={data.trend.series}
            ticks={axis.ticks}
            area
            height={250}
            ariaLabel={`Digital safety trends, ${periodLabel(days).toLowerCase()}`}
          />
        </Card>

        <Card>
          <CardHeader title="Reported Concern Categories" subtitle="Aggregated, non-identifying categories." />
          <DonutChart slices={data.categories} total={k.reported.value} />
        </Card>
      </div>

      <div className="dash-row dash-row--even">
        <Card>
          <CardHeader title="Reported Platform Distribution" subtitle="Channel types mentioned in anonymized reports." />
          <BarList rows={[...data.platforms].sort((a, b) => (b.value ?? 0) - (a.value ?? 0))} />
          <p className="card-note">
            <Icon name="alert-triangle" color="#9993a2" />
            Presence in reports does not imply platform responsibility.
          </p>
        </Card>

        <Card>
          <CardHeader
            title="Regional Safety Overview"
            subtitle="Province-level aggregate activity only."
            actions={<TextLink to="/geography">Explore map</TextLink>}
          />
          <div className="region">
            <ProvinceMap regions={data.regions} selected={top?.name} compact />
            {top ? (
              <div>
                <h3 className="region__name">{top.name}</h3>
                <p className="region__value">
                  {top.reports} <span>aggregate reports</span>
                </p>
                <Badge tone={top.level === 'Higher' ? 'warning' : 'brand'}>
                  {top.level === 'Higher' ? 'Highest reporting activity' : `${top.level} activity`}
                </Badge>
                <p className="region__note">Minimum privacy threshold satisfied.</p>
                <Link to="/geography" className="text-link">
                  View regional insights
                </Link>
              </div>
            ) : (
              <p className="region__note">Not enough reports in this period to show any province.</p>
            )}
          </div>
        </Card>
      </div>

      <div className="dash-row dash-row--activity">
        <Card>
          <CardHeader
            title="Recent Partner Activity"
            subtitle="Organization-level actions only."
            actions={can('audit.view') ? <TextLink to="/audit">View audit log</TextLink> : undefined}
          />
          <DataTable
            caption="Recent partner activity"
            rows={data.activity}
            rowKey={(r) => `${r.activity}-${r.detail}`}
            empty="No partner activity in the last 60 days."
            columns={[
              {
                header: 'Activity',
                cell: (r) => (
                  <>
                    {r.activity}
                    <span className="list-row__meta table-sub">{r.detail}</span>
                  </>
                ),
                strong: true,
              },
              { header: 'Category', cell: (r) => r.category },
              { header: 'Date', cell: (r) => formatDate(r.at) },
              { header: 'Authorized team', cell: (r) => r.team },
              {
                header: 'Status',
                cell: (r) => <Badge tone={r.status === 'Draft' ? 'neutral' : r.status === 'Published' ? 'brand' : 'success'}>{r.status}</Badge>,
              },
            ]}
          />
        </Card>

        <Card>
          <CardHeader title="Quick Actions" subtitle="Common partner workflows" />
          <nav aria-label="Quick actions">
            {quickActions
              .filter((a) => !a.permission || can(a.permission))
              .slice(0, 4)
              .map((a) => {
                const body = (
                  <>
                    <span className="icon-tile icon-tile--sm">
                      <Icon name={a.icon} color="var(--primary)" />
                    </span>
                    <span className="list-row__body">
                      <span className="security-row__title">{a.title}</span>
                      <span className="list-row__meta">{a.meta}</span>
                    </span>
                    <Icon name="chevron-right" color="var(--text-subtle)" />
                  </>
                );
                return a.external ? (
                  <a key={a.title} href={`${a.to}?days=${days}`} className="list-row quick-action" download>
                    {body}
                  </a>
                ) : (
                  <Link key={a.title} to={a.to} className="list-row quick-action">
                    {body}
                  </Link>
                );
              })}
          </nav>
        </Card>
      </div>
    </>
  );
}
