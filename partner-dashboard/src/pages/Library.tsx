// Awareness Resource Library (Figma 12:5297). Reviewed materials from the API;
// filter by audience or language and open one to read it.
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import imgImageAbuse from '../assets/library/image-abuse.svg';
import imgPrivacy from '../assets/library/privacy.svg';
import imgReporting from '../assets/library/reporting.svg';
import imgSocial from '../assets/library/social.svg';
import imgSupporting from '../assets/library/supporting.svg';
import imgThreats from '../assets/library/threats.svg';
import { useAuth } from '../auth';
import { Icon } from '../components/Icon';
import { Button, Card, LoadState, Modal, PageIntro, SearchField } from '../components/ui';
import { formatDate } from '../format';
import { errorMessage, useApi } from '../useApi';
import './pages.css';

type Resource = {
  id: string;
  slug: string;
  title: string;
  tag: string;
  audience: 'Students' | 'Parents' | 'Educators' | 'All audiences';
  languages: string[];
  minutes: number;
  summary: string;
  reviewedAt: string;
  usedInCampaigns: number;
};

/** Illustration and tint for each resource; unknown ones get the privacy art. */
const art: Record<string, { img: string; tint: string }> = {
  'recognizing-online-threats': { img: imgThreats, tint: '#ede7ff' },
  'understanding-image-based-abuse': { img: imgImageAbuse, tint: '#fae7f1' },
  'protecting-digital-privacy': { img: imgPrivacy, tint: '#e3f1f6' },
  'safe-social-media-practices': { img: imgSocial, tint: '#ffeddf' },
  'understanding-reporting-options': { img: imgReporting, tint: '#fae7f1' },
  'supporting-someone-experiencing-abuse': { img: imgSupporting, tint: '#e3f1f6' },
  'spotting-ai-manipulated-images': { img: imgImageAbuse, tint: '#ede7ff' },
  'talking-with-teens-about-sextortion': { img: imgSupporting, tint: '#ffeddf' },
  'responding-to-a-disclosure-in-class': { img: imgReporting, tint: '#e3f1f6' },
};
const artFor = (slug: string) => art[slug] ?? { img: imgPrivacy, tint: '#e3f1f6' };

const filters = ['All resources', 'Students', 'Parents', 'Educators', 'English', 'Sinhala', 'Tamil'] as const;
type Filter = (typeof filters)[number];

function matches(r: Resource, f: Filter) {
  if (f === 'All resources') return true;
  if (f === 'English' || f === 'Sinhala' || f === 'Tamil') return r.languages.includes(f);
  return r.audience === f || r.audience === 'All audiences';
}

export function Library() {
  const list = useApi<{ resources: Resource[] }>('/resources');
  const [filter, setFilter] = useState<Filter>('All resources');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (list.data?.resources ?? []).filter(
      (r) => matches(r, filter) && (!q || `${r.title} ${r.tag} ${r.summary}`.toLowerCase().includes(q)),
    );
  }, [list.data, filter, query]);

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

      {!list.data ? (
        <LoadState loading={list.loading} error={list.error && errorMessage(list.error)} onRetry={list.reload} />
      ) : (
        <>
          <div className="grid grid--3">
            {shown.map((r) => (
              <Card key={r.id} className="resource">
                <div className="resource__thumb" style={{ background: artFor(r.slug).tint }}>
                  <img src={artFor(r.slug).img} width={34} height={34} alt="" />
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
                  <button type="button" className="text-link" onClick={() => setOpen(r.slug)}>
                    View resource
                    <Icon name="arrow-right" size={16} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
          {shown.length === 0 ? <p className="empty">No resources match this filter.</p> : null}
        </>
      )}

      {open ? <ResourceDialog slug={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

function ResourceDialog({ slug, onClose }: { slug: string; onClose: () => void }) {
  const navigate = useNavigate();
  const { can } = useAuth();
  const r = useApi<Resource & { body: string[] }>(`/resources/${slug}`);
  const d = r.data;

  return (
    <Modal
      wide
      title={d?.title ?? 'Resource'}
      description={d ? `${d.tag} · ${d.audience} · ${d.minutes} min read` : undefined}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {can('campaigns.manage') ? <Button onClick={() => navigate('/campaigns/new')}>Use in a campaign</Button> : null}
        </>
      }
    >
      {!d ? (
        <LoadState loading={r.loading} error={r.error && errorMessage(r.error)} onRetry={r.reload} />
      ) : (
        <article className="reader">
          <p className="reader__summary">{d.summary}</p>
          {d.body.map((para) => (
            <p key={para}>{para}</p>
          ))}
          <p className="list-row__meta">
            Available in {d.languages.join(', ')} · Reviewed {formatDate(d.reviewedAt)} · Used in {d.usedInCampaigns} of your
            campaigns
          </p>
        </article>
      )}
    </Modal>
  );
}
