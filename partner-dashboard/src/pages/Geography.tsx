// Geographic Insights (Figma 12:3241). Province-level aggregates only;
// regions below the privacy threshold are suppressed.
import { useState } from 'react';

import mapUrl from '../assets/maps/sri-lanka-regions.svg';
import { BarList, Legend, LineChart, lineColors } from '../components/charts';
import { Icon } from '../components/Icon';
import { Badge, Card, CardHeader, FilterButton, PageIntro, PrivacyStrip } from '../components/ui';
import { regionalSeries, regions, weekDays, weekTicks } from '../data/sample';
import './pages.css';
import './dashboard.css';

// Sequential scale used by the map (one hue, light -> dark).
const scale = [
  { label: 'Lower', color: '#dcd1f5' },
  { label: 'Moderate', color: '#ad98de' },
  { label: 'Higher', color: '#7054c8' },
];

const seriesColors = [lineColors[0], lineColors[2]];

export function Geography() {
  const [name, setName] = useState(regions[0].name);
  const region = regions.find((r) => r.name === name) ?? regions[0];

  return (
    <>
      <PageIntro
        eyebrow="Privacy-thresholded data"
        title="Geographic Insights"
        description="Generalized regional trends for prevention planning — never individual incident locations."
        actions={<FilterButton />}
      />

      <div className="split geo-split">
        <Card className="geo-map">
          <div className="geo-map__head">
            <label className="visually-hidden" htmlFor="region">
              Province
            </label>
            <select id="region" className="select" value={name} onChange={(e) => setName(e.target.value)}>
              {regions.map((r) => (
                <option key={r.name}>{r.name}</option>
              ))}
            </select>
            <Legend items={scale} />
          </div>
          <img
            className="geo-map__img"
            src={mapUrl}
            width={260}
            height={430}
            alt="Map of Sri Lanka shaded from lower to higher aggregate report volume by region"
          />
          <p className="geo-map__note">
            <Icon name="shield-check" color="#6e5bb0" />
            No pins, schools, addresses, or exact locations are displayed.
          </p>
        </Card>

        <div className="stack">
          <Card>
            <Badge tone="brand">{region.name}</Badge>
            {region.reports === null ? (
              <p className="geo-suppressed">
                Data suppressed for this province because the sample is below the minimum privacy threshold.
              </p>
            ) : (
              <>
                <div className="geo-total">
                  <strong>{region.reports}</strong>
                  <span>
                    Aggregate reports
                    <small>01–30 November</small>
                  </span>
                </div>
                <dl className="geo-facts">
                  <div>
                    <dt>Change</dt>
                    <dd>
                      {region.change} <span className="geo-neutral">neutral</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Leading concern</dt>
                    <dd>{region.leading}</dd>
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
              <CardHeader title="Category distribution" />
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
          <Legend items={regionalSeries.map((s, i) => ({ label: s.name, color: seriesColors[i] }))} />
          <span className="chart-hint">Hover for aggregate values</span>
        </div>
        <LineChart
          labels={weekDays}
          ticks={weekTicks}
          series={regionalSeries}
          colors={seriesColors}
          max={60}
          height={230}
          ariaLabel="Regional reporting trend over four weeks"
        />
      </Card>

      <PrivacyStrip>
        Regional data is suppressed whenever small sample sizes could enable re-identification. Exact victim locations are
        never collected for this view.
      </PrivacyStrip>
    </>
  );
}
