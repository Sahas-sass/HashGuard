// Help & Support (Figma 12:9258): searchable articles by topic, and how to
// reach partner support.
import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { Icon } from '../components/Icon';
import { Button, Card, Modal, PageIntro } from '../components/ui';
import { topics, type Article, type Topic } from '../help';
import './pages.css';

export function Help() {
  // The top-bar search can open this page with a query.
  const [query, setQuery] = useState(((useLocation().state ?? {}) as { q?: string }).q ?? '');
  const [topic, setTopic] = useState<Topic | null>(null);
  const [contact, setContact] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return topics.flatMap((t) =>
      t.articles.filter((a) => `${a.title} ${a.body.join(' ')}`.toLowerCase().includes(q)).map((a) => ({ topic: t, article: a })),
    );
  }, [query]);

  return (
    <>
      <PageIntro
        eyebrow="Partner support"
        title="Help & Support"
        description="Find guidance for using the portal responsibly and managing authorized access."
      />

      <section className="card help-hero">
        <h2 className="help-hero__title">How can we help?</h2>
        <label className="help-hero__search">
          <Icon name="search" color="var(--text-subtle)" />
          <span className="visually-hidden">Search the help center</span>
          <input type="search" placeholder="Search the help center" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </section>

      {query.trim().length >= 2 ? (
        <Card className="mt">
          {results.length === 0 ? <p className="empty">No articles match “{query.trim()}”.</p> : null}
          {results.map(({ topic: t, article }) => (
            <ArticleView key={article.title} article={article} topic={t.title} />
          ))}
        </Card>
      ) : (
        <div className="grid grid--4">
          {topics.map((t) => (
            <Card key={t.key} className="topic-card">
              <span className="icon-tile">
                <Icon name={t.icon} color="var(--primary)" />
              </span>
              <h3 className="topic-card__title">{t.title}</h3>
              <p className="topic-card__body">{t.body}</p>
              <button type="button" className="text-link topic-card__link" onClick={() => setTopic(t)}>
                View {t.articles.length} articles
                <Icon name="arrow-right" size={16} />
              </button>
            </Card>
          ))}
        </div>
      )}

      <Card className="help-contact">
        <div>
          <span className="chip">Authorized partners</span>
          <h2 className="help-contact__title">Need more help?</h2>
          <p className="help-contact__body">
            Contact the partner support team for account and portal guidance. Never send evidence or personal details by
            email.
          </p>
        </div>
        <Button icon="mail" onClick={() => setContact(true)}>
          Contact support
        </Button>
      </Card>

      {topic ? (
        <Modal wide title={topic.title} description={topic.body} onClose={() => setTopic(null)} footer={<Button onClick={() => setTopic(null)}>Close</Button>}>
          {topic.articles.map((a) => (
            <ArticleView key={a.title} article={a} />
          ))}
        </Modal>
      ) : null}

      {contact ? (
        <Modal
          title="Contact partner support"
          description="Fictional demo contacts. Replace these before a pilot."
          onClose={() => setContact(false)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setContact(false)}>
                Close
              </Button>
              <a className="btn btn--primary" href="mailto:support@hashguard-demo.org?subject=HashGuard%20partner%20portal">
                Write an email
              </a>
            </>
          }
        >
          <dl className="policy-list">
            {[
              ['Email', 'support@hashguard-demo.org'],
              ['Hours', 'Weekdays 9:00–17:00, Sri Lanka time'],
              ['Urgent child safety', 'National Child Protection Authority: 1929'],
              ['Cyber incidents', 'Sri Lanka CERT: +94 11 269 1692'],
            ].map(([term, value]) => (
              <div key={term} className="policy-list__row">
                <dt className="list-row__meta">{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="list-row__meta">
            Include your organization and the page you were on. Do not include case reference IDs together with any
            personal details.
          </p>
        </Modal>
      ) : null}
    </>
  );
}

function ArticleView({ article, topic }: { article: Article; topic?: string }) {
  return (
    <details className="article">
      <summary>
        {article.title}
        {topic ? <span className="list-row__meta"> · {topic}</span> : null}
      </summary>
      <div className="reader">
        {article.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </details>
  );
}
