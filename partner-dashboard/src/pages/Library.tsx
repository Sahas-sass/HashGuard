// Awareness Resource Library (Figma 12:5297). Filter by audience or language.
import { useMemo, useState } from 'react';

import imgImageAbuse from '../assets/library/image-abuse.svg';
import imgPrivacy from '../assets/library/privacy.svg';
import imgReporting from '../assets/library/reporting.svg';
import imgSocial from '../assets/library/social.svg';
import imgSupporting from '../assets/library/supporting.svg';
import imgThreats from '../assets/library/threats.svg';
import { Icon } from '../components/Icon';
import { Card, PageIntro, SearchField } from '../components/ui';
import './pages.css';

type Resource = {
  title: string;
  tag: string;
  audience: 'Students' | 'Parents' | 'Educators' | 'All audiences';
  languages: ('English' | 'Sinhala' | 'Tamil')[];
  minutes: number;
  img: string;
  tint: string;
};

const all3: Resource['languages'] = ['English', 'Sinhala', 'Tamil'];

const resources: Resource[] = [
  { title: 'Recognizing Online Threats', tag: 'Safety basics', audience: 'Students', languages: ['English', 'Sinhala'], minutes: 6, img: imgThreats, tint: '#ede7ff' },
  { title: 'Understanding Image-Based Abuse', tag: 'Digital dignity', audience: 'Educators', languages: ['English', 'Tamil'], minutes: 8, img: imgImageAbuse, tint: '#fae7f1' },
  { title: 'Protecting Digital Privacy', tag: 'Privacy', audience: 'All audiences', languages: all3, minutes: 5, img: imgPrivacy, tint: '#e3f1f6' },
  { title: 'Safe Social Media Practices', tag: 'Social safety', audience: 'Students', languages: all3, minutes: 7, img: imgSocial, tint: '#ffeddf' },
  { title: 'Understanding Reporting Options', tag: 'Support', audience: 'Parents', languages: ['English', 'Sinhala'], minutes: 6, img: imgReporting, tint: '#fae7f1' },
  { title: 'Supporting Someone Experiencing Abuse', tag: 'Support', audience: 'Educators', languages: all3, minutes: 9, img: imgSupporting, tint: '#e3f1f6' },
];

const filters = ['All resources', 'Students', 'Parents', 'Educators', 'English', 'Sinhala', 'Tamil'] as const;
type Filter = (typeof filters)[number];

function matches(r: Resource, f: Filter) {
  if (f === 'All resources') return true;
  if (f === 'English' || f === 'Sinhala' || f === 'Tamil') return r.languages.includes(f);
  return r.audience === f || r.audience === 'All audiences';
}

export function Library() {
  const [filter, setFilter] = useState<Filter>('All resources');
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => matches(r, filter) && (!q || `${r.title} ${r.tag}`.toLowerCase().includes(q)));
  }, [filter, query]);

  return (
    <>
      <PageIntro
        eyebrow="Reviewed education"
        title="Awareness Resource Library"
        description="Practical, inclusive materials for prevention and trusted support."
        actions={<SearchField placeholder="Search resources" value={query} onChange={setQuery} />}
      />

      <div className="pill-row" role="group" aria-label="Filter resources">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            className={`pill${filter === f ? ' is-active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid--3">
        {shown.map((r) => (
          <Card key={r.title} className="resource">
            <div className="resource__thumb" style={{ background: r.tint }}>
              <img src={r.img} width={34} height={34} alt="" />
            </div>
            <span className="chip resource__tag">{r.tag}</span>
            <h2 className="resource__title">{r.title}</h2>
            <p className="list-row__meta">
              {r.audience} · {r.languages.length === 3 ? '3 languages' : r.languages.join(' · ')}
            </p>
            <div className="resource__foot">
              <span className="resource__time">
                <Icon name="clock" color="#96909f" />
                {r.minutes} min read
              </span>
              <button type="button" className="text-link">
                View resource
                <Icon name="arrow-right" size={16} />
              </button>
            </div>
          </Card>
        ))}
      </div>
      {shown.length === 0 ? <p className="empty">No resources match this filter.</p> : null}
    </>
  );
}
