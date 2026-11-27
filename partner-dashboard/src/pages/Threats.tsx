// Threat Intelligence (Figma 12:1577). Fictional, aggregated patterns only.
import { Legend, LineChart, lineColors } from '../components/charts';
import { Badge, Button, Card, CardHeader, DataTable, FilterButton, PageIntro, PrivacyStrip, StatCard, type BadgeTone } from '../components/ui';
import { patternSeries, threatPatterns, weekDays, weekTicks, type ThreatPattern } from '../data/sample';
import './pages.css';
import './dashboard.css';

const trendTone: Record<ThreatPattern['trend'], BadgeTone> = { Rising: 'danger', Stable: 'neutral', Declining: 'success' };

// Two series: purple + green (the validated line palette, skipping blue).
const seriesColors = [lineColors[0], lineColors[2]];

export function Threats() {
  return (
    <>
      <PageIntro
        eyebrow="Anonymized intelligence"
        title="Threat Intelligence"
        description="Identify emerging digital safety patterns without exposing individual people or source evidence."
        actions={<Button icon="megaphone-white">Create initiative</Button>}
      />

      <div className="grid grid--stats">
        <StatCard icon="pulse" value={8} label="Patterns identified" />
        <StatCard icon="layers" value={<span className="stat__text">AI-manipulated content</span>} label="Most frequent emerging concern" />
        <StatCard icon="trend-up-alt" value={2} label="Emerging trends" />
        <StatCard icon="bar-chart" value="+12%" label="Reporting volume change" />
      </div>

      <Card>
        <CardHeader
          title="Pattern reporting volume"
          subtitle="Aggregate observations across the selected period."
          actions={<FilterButton />}
        />
        <div className="chart-head">
          <Legend items={patternSeries.map((s, i) => ({ label: s.name, color: seriesColors[i] }))} />
          <span className="chart-hint">Hover for aggregate values</span>
        </div>
        <LineChart
          labels={weekDays}
          ticks={weekTicks}
          series={patternSeries}
          colors={seriesColors}
          max={60}
          height={230}
          ariaLabel="Pattern reporting volume over four weeks"
        />
      </Card>

      <Card className="mt">
        <CardHeader
          title="Threat pattern analysis"
          subtitle="Fictional patterns derived from anonymized demonstration data."
          actions={
            <>
              <FilterButton />
              <button type="button" className="filter-btn">
                Export view
              </button>
            </>
          }
        />
        <DataTable<ThreatPattern>
          caption="Threat pattern analysis"
          rows={threatPatterns}
          rowKey={(r) => r.id}
          chevron
          columns={[
            { header: 'Pattern ID', cell: (r) => r.id, strong: true },
            { header: 'Category', cell: (r) => r.category },
            { header: 'Platform type', cell: (r) => r.platform },
            { header: 'First observed', cell: (r) => r.first },
            { header: 'Last observed', cell: (r) => r.last },
            { header: 'Reports', cell: (r) => r.reports },
            {
              header: 'Trend',
              cell: (r) => (
                <Badge tone={trendTone[r.trend]} icon={r.trend === 'Rising' ? 'rising' : undefined}>
                  {r.trend}
                </Badge>
              ),
            },
            { header: 'Status', cell: (r) => <Badge tone="brand">{r.status}</Badge> },
          ]}
        />
      </Card>

      <PrivacyStrip>
        Only anonymized and aggregated information is shown. Original sensitive images remain on the user’s device.
      </PrivacyStrip>
    </>
  );
}
