// Safety Programs (Figma 12:3964).
import { Link, useNavigate } from 'react-router-dom';

import { Legend, LineChart, lineColors } from '../components/charts';
import { Icon } from '../components/Icon';
import { Button, Card, CardHeader, PageIntro, StatCard } from '../components/ui';
import { programSeries, upcomingCampaigns, weekDays, weekTicks } from '../data/sample';
import './pages.css';
import './dashboard.css';

const seriesColors = [lineColors[0], lineColors[2]];

const tools = [
  { icon: 'megaphone', title: 'Create Awareness Campaign', body: 'Plan audience, language, and resources', to: '/campaigns/new' },
  { icon: 'book', title: 'Browse Resource Library', body: 'Use reviewed educational modules', to: '/resources' },
  { icon: 'check-circle', title: 'Tuition-Class Safety Audit', body: 'Complete a non-identifying group check', to: '/programs' },
];

export function Programs() {
  const navigate = useNavigate();

  return (
    <>
      <PageIntro
        eyebrow="Prevention programs"
        title="Safety Programs"
        description="Coordinate community awareness using anonymized insights and trusted educational resources."
        actions={
          <Button icon="plus" onClick={() => navigate('/campaigns/new')}>
            Create campaign
          </Button>
        }
      />

      <div className="grid grid--stats">
        <StatCard icon="graduation" value={24} label="Awareness sessions" />
        <StatCard icon="building" value={11} label="Participating institutions" />
        <StatCard icon="book" value={386} label="Modules completed" />
        <StatCard icon="calendar" value={4} label="Upcoming campaigns" />
      </div>

      <div className="split">
        <Card>
          <CardHeader title="Program activity" subtitle="Sessions and completions over the selected period." />
          <div className="chart-head">
            <Legend items={programSeries.map((s, i) => ({ label: s.name, color: seriesColors[i] }))} />
            <span className="chart-hint">Hover for values</span>
          </div>
          <LineChart
            labels={weekDays}
            ticks={weekTicks}
            series={programSeries}
            colors={seriesColors}
            max={60}
            height={220}
            unit=""
            ariaLabel="Program activity over four weeks"
          />
        </Card>

        <Card>
          <CardHeader title="Upcoming campaigns" />
          {upcomingCampaigns.map((c) => (
            <Link key={c.title} to="/campaigns/new" className="list-row quick-action">
              <span className="date-tile">
                <strong>{c.day}</strong>
                <span>{c.month}</span>
              </span>
              <span className="list-row__body">
                <span className="security-row__title">{c.title}</span>
                <span className="list-row__meta">{c.meta}</span>
              </span>
              <Icon name="chevron-right" color="var(--text-subtle)" />
            </Link>
          ))}
        </Card>
      </div>

      <div className="grid grid--3 mt">
        {tools.map((t) => (
          <Card key={t.title} className="topic-card">
            <span className="icon-tile">
              <Icon name={t.icon} color="var(--primary)" />
            </span>
            <h3 className="topic-card__title">{t.title}</h3>
            <p className="topic-card__body">{t.body}</p>
            <Link to={t.to} className="text-link topic-card__link">
              Open tool
              <Icon name="arrow-right" size={16} />
            </Link>
          </Card>
        ))}
      </div>
    </>
  );
}
