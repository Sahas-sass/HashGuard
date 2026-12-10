// Dashboard overview (Figma 12:199). All numbers are fictional aggregates.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import mapUrl from '../assets/maps/sri-lanka-overview.svg';
import { useUser } from '../auth';
import { BarList, DonutChart, Legend, LineChart, Sparkline, lineColors } from '../components/charts';
import { Icon } from '../components/Icon';
import { Badge, Card, CardHeader, DataTable, TextLink } from '../components/ui';
import { concernCategories, novDays, partnerActivity, platformDistribution, trendSeries } from '../data/sample';
import './pages.css';
import './dashboard.css';

type Tone = 'brand' | 'warning' | 'success' | 'danger' | 'info';

const toneColor: Record<Tone, { bg: string; ink: string }> = {
  brand: { bg: '#f1edfc', ink: 'var(--primary)' },
  warning: { bg: '#fff3df', ink: 'var(--warning-ink)' },
  success: { bg: '#e8f5ed', ink: 'var(--success-ink)' },
  danger: { bg: '#fae9eb', ink: 'var(--danger-ink)' },
  info: { bg: '#e6f3fa', ink: 'var(--info-ink)' },
};

const kpis: { icon: string; value: number; label: string; note: string; tone: Tone; spark: number[]; demo?: boolean; trend?: string }[] = [
  { icon: 'doc-purple', value: 271, label: 'Reported Incidents', note: '', tone: 'brand', spark: [4, 6, 5, 8, 7, 10, 12], demo: true, trend: '12% vs previous period' },
  { icon: 'search-alt', value: 46, label: 'Active Reports', note: 'Awaiting authorized action', tone: 'warning', spark: [5, 4, 6, 5, 7, 6, 8] },
  { icon: 'check-alt', value: 189, label: 'Resolved Reports', note: '69.7% of period reports', tone: 'success', spark: [3, 5, 6, 6, 8, 9, 11] },
  { icon: 'pulse-red', value: 8, label: 'Emerging Patterns', note: '2 require monitoring', tone: 'danger', spark: [2, 3, 2, 4, 3, 5, 6] },
  { icon: 'graduation-alt', value: 24, label: 'Awareness Sessions', note: 'Across 11 institutions', tone: 'brand', spark: [3, 4, 4, 6, 5, 7, 8] },
  { icon: 'building-alt', value: 18, label: 'Organizations Engaged', note: 'Within permitted network', tone: 'info', spark: [5, 5, 6, 6, 7, 7, 8] },
];

const quickActions = [
  { icon: 'doc', title: 'View Reports', meta: 'Review permitted status data', to: '/reports' },
  { icon: 'sparkles', title: 'Explore Threat Insights', meta: 'See emerging aggregate patterns', to: '/threats' },
  { icon: 'megaphone', title: 'Create Campaign', meta: 'Plan a prevention program', to: '/campaigns/new' },
  { icon: 'chart', title: 'Generate Report', meta: 'Export anonymized analytics', to: '/reports' },
];

type Period = 'daily' | 'weekly' | 'monthly';

function aggregate(period: Period) {
  if (period === 'daily') return { labels: novDays, series: trendSeries, ticks: ['01 Nov', '07 Nov', '14 Nov', '21 Nov', '30 Nov'] };
  const size = period === 'weekly' ? 7 : 30;
  const groups = Math.ceil(novDays.length / size);
  const labels = Array.from({ length: groups }, (_, g) => (period === 'weekly' ? `Week ${g + 1}` : 'November'));
  const series = trendSeries.map((s) => ({
    name: s.name,
    values: labels.map((_, g) => s.values.slice(g * size, g * size + size).reduce((a, b) => a + b, 0)),
  }));
  return { labels, series, ticks: labels };
}

export function Dashboard() {
  const user = useUser();
  const [period, setPeriod] = useState<Period>('daily');
  const trend = useMemo(() => aggregate(period), [period]);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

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
            <span>Updated 20 min ago</span>
          </p>
        </div>
        <div className="dash-anon">
          <Icon name="privacy-shield" color="var(--safe-ink)" />
          <span>
            <strong>All insights are anonymized</strong>
            <span>Aggregated demo data · 01–30 Nov 2024</span>
          </span>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map((k) => (
          <div key={k.label} className="card kpi">
            <span className="kpi__icon" style={{ background: toneColor[k.tone].bg }}>
              <Icon name={k.icon} color={toneColor[k.tone].ink} />
            </span>
            <p className="kpi__value">
              {k.value}
              {k.demo ? <span className="chip">Demo</span> : null}
            </p>
            <p className="kpi__label">{k.label}</p>
            <div className="kpi__foot">
              {k.trend ? (
                <span className="kpi__trend">
                  <Icon name="trend-up" size={13} color="#95631e" />
                  {k.trend}
                </span>
              ) : (
                <span className="kpi__note">{k.note}</span>
              )}
              <Sparkline values={k.spark} color={k.tone === 'danger' ? '#d0606f' : k.tone === 'success' ? lineColors[2] : lineColors[0]} />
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
              <div className="seg" role="tablist" aria-label="Period">
                {(['daily', 'weekly', 'monthly'] as Period[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="tab"
                    aria-selected={period === p}
                    className={period === p ? 'is-active' : undefined}
                    onClick={() => setPeriod(p)}
                  >
                    {p[0].toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>
            }
          />
          <div className="chart-head">
            <Legend items={trend.series.map((s, i) => ({ label: s.name, color: lineColors[i] }))} />
            <span className="chart-hint">Hover for aggregate values</span>
          </div>
          <LineChart
            labels={trend.labels}
            series={trend.series}
            ticks={trend.ticks}
            area
            height={250}
            ariaLabel="Digital safety trends, November 2024"
          />
        </Card>

        <Card>
          <CardHeader title="Reported Concern Categories" subtitle="Aggregated, non-identifying categories." />
          <DonutChart slices={concernCategories} />
        </Card>
      </div>

      <div className="dash-row dash-row--even">
        <Card>
          <CardHeader title="Reported Platform Distribution" subtitle="Channel types mentioned in anonymized reports." />
          <BarList rows={platformDistribution} />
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
            <img src={mapUrl} width={130} height={215} alt="Map of Sri Lanka shaded by aggregate report volume per region" />
            <div>
              <h3 className="region__name">Western Province</h3>
              <p className="region__value">
                82 <span>aggregate reports</span>
              </p>
              <Badge tone="warning">Elevated reporting activity</Badge>
              <p className="region__note">Minimum privacy threshold satisfied.</p>
              <Link to="/geography" className="text-link">
                View regional insights
              </Link>
            </div>
          </div>
        </Card>
      </div>

      <div className="dash-row dash-row--activity">
        <Card>
          <CardHeader
            title="Recent Partner Activity"
            subtitle="Organization-level actions only."
            actions={<TextLink to="/audit">View audit log</TextLink>}
          />
          <DataTable
            caption="Recent partner activity"
            rows={partnerActivity}
            rowKey={(r) => r.activity}
            columns={[
              { header: 'Activity', cell: (r) => r.activity, strong: true },
              { header: 'Category', cell: (r) => r.category },
              { header: 'Date', cell: (r) => r.date },
              { header: 'Authorized team', cell: (r) => r.team },
              { header: 'Status', cell: (r) => <Badge tone="success">{r.status}</Badge> },
            ]}
          />
        </Card>

        <Card>
          <CardHeader title="Quick Actions" subtitle="Common partner workflows" />
          <nav aria-label="Quick actions">
            {quickActions.map((a) => (
              <Link key={a.title} to={a.to} className="list-row quick-action">
                <span className="icon-tile icon-tile--sm">
                  <Icon name={a.icon} color="var(--primary)" />
                </span>
                <span className="list-row__body">
                  <span className="security-row__title">{a.title}</span>
                  <span className="list-row__meta">{a.meta}</span>
                </span>
                <Icon name="chevron-right" color="var(--text-subtle)" />
              </Link>
            ))}
          </nav>
        </Card>
      </div>
    </>
  );
}
