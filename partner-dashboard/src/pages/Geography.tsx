// Geographic Insights (Figma 12:3241). Province-level aggregates only;
// provinces below the privacy threshold arrive hidden from the API.
import { useState } from 'react';

import { chartAxis, type Count, type Trend } from '../analytics';
import { BarList, Legend, LineChart, lineColors } from '../components/charts';
import { Icon } from '../components/Icon';
import { levelLegend, ProvinceMap } from '../components/ProvinceMap';
import { Badge, Card, CardHeader, DataTable, LoadState, PageIntro, PrivacyStrip } from '../components/ui';
import { formatChange, formatRange } from '../format';
import { periodLabel, usePeriod } from '../period';
import { errorMessage, useApi } from '../useApi';
import './pages.css';
import './dashboard.css';

type Region = {
  name: string;
  reports: Count;
  change: number | null;
  leading: string | null;
  level: string;
  categories: { label: string; value: Count }[];
};

type RegionData = {
  period: { days: number; from: string; to: string };
  province: string;
  regions: Region[];
  trend: Trend;
};

const seriesColors = [lineColors[0], lineColors[2]];

export function Geography() {
  const { days } = usePeriod();
  const [chosen, setChosen] = useState<string | null>(null);
  const geo = useApi<RegionData>(`/analytics/regions?days=${days}${chosen ? `&province=${encodeURIComponent(chosen)}` : ''}`);
  const data = geo.data;
  const region = data?.regions.find((r) => r.name === data.province);

  return (
    <>
      <PageIntro
        eyebrow="Privacy-thresholded data"
        title="Geographic Insights"
        description="Generalized regional trends for prevention planning — never individual incident locations."
      />

      {!data || !region ? (
        <LoadState loading={geo.loading} error={geo.error && errorMessage(geo.error)} onRetry={geo.reload} />
      ) : (
        <>
          <div className="split geo-split">
            <Card className="geo-map">
              <div className="geo-map__head">
                <label className="visually-hidden" htmlFor="region">
                  Province
                </label>
                <select id="region" className="select" value={data.province} onChange={(e) => setChosen(e.target.value)}>
                  {data.regions.map((r) => (
                    <option key={r.name}>{r.name}</option>
                  ))}
                </select>
              </div>
              <ProvinceMap regions={data.regions} selected={data.province} onSelect={setChosen} />
              <Legend items={levelLegend} />
              <p className="geo-map__note">
                <Icon name="shield-check" color="#6e5bb0" />
                Schematic map. No pins, schools, addresses, or exact locations are displayed.
              </p>
            </Card>

            <div className="stack">
              <Card>
                <Badge tone="brand">{region.name}</Badge>
                {region.reports === null ? (
                  <p className="geo-suppressed">
                    Data hidden for this province: fewer than 5 reports in this period, or hiding it protects another small
                    count. Try a longer period.
                  </p>
                ) : (
                  <>
                    <div className="geo-total">
                      <strong>{region.reports}</strong>
                      <span>
                        Aggregate reports
                        <small>{formatRange(data.period.from, data.period.to)}</small>
                      </span>
                    </div>
                    <dl className="geo-facts">
                      <div>
                        <dt>Change</dt>
                        <dd>{region.change === null ? 'No comparison' : `${formatChange(region.change)} vs previous period`}</dd>
                      </div>
                      <div>
                        <dt>Leading concern</dt>
                        <dd>{region.leading ?? 'Hidden (small counts)'}</dd>
                      </div>
                      <div>
                        <dt>Privacy threshold</dt>
                        <dd className="geo-ok">Satisfied</dd>
                      </div>
                    </dl>
                  </>
                )}
              </Card>

              {region.categories.length ? (
                <Card>
                  <CardHeader title="Category distribution" subtitle="Categories with fewer than 5 reports are not listed." />
                  <BarList rows={region.categories} />
                </Card>
              ) : null}
            </div>
          </div>

          <Card className="mt">
            <CardHeader
              title="Regional reporting trend"
              subtitle="Aggregate report volume; higher activity may reflect increased awareness or reporting access."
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
              ariaLabel={`${data.province} reporting trend, ${periodLabel(days).toLowerCase()}`}
            />
          </Card>

          <Card className="mt">
            <CardHeader title="All provinces" subtitle={`${periodLabel(days)} · select a row to view it above.`} />
            <DataTable<Region>
              caption="Reports by province"
              rows={[...data.regions].sort((a, b) => (b.reports ?? -1) - (a.reports ?? -1))}
              rowKey={(r) => r.name}
              chevron
              onRowClick={(r) => {
                setChosen(r.name);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              rowLabel={(r) => `View ${r.name}`}
              columns={[
                { header: 'Province', cell: (r) => r.name, strong: true },
                { header: 'Reports', cell: (r) => r.reports ?? 'Hidden' },
                { header: 'Change', cell: (r) => formatChange(r.change) || '—' },
                { header: 'Leading concern', cell: (r) => r.leading ?? '—' },
                {
                  header: 'Activity level',
                  cell: (r) => (
                    <Badge tone={r.level === 'Higher' ? 'warning' : r.level === 'Hidden' ? 'neutral' : 'brand'}>{r.level}</Badge>
                  ),
                },
              ]}
            />
          </Card>
        </>
      )}

      <PrivacyStrip>
        Regional data is hidden whenever small numbers could enable re-identification. Exact victim locations are never
        collected for this view.
      </PrivacyStrip>
    </>
  );
}
