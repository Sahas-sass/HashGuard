// Help & Support (Figma 12:9258).
import { Icon } from '../components/Icon';
import { Button, Card, PageIntro } from '../components/ui';
import './pages.css';

const topics = [
  { icon: 'graduation', title: 'Getting started', body: 'Partner access, navigation, and first steps' },
  { icon: 'doc', title: 'Reports & statuses', body: 'Understand permitted data and confirmations' },
  { icon: 'chart', title: 'Analytics & exports', body: 'Build privacy-safe organization reports' },
  { icon: 'shield-check', title: 'Privacy & security', body: 'Data handling, roles, and audit records' },
];

export function Help() {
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
          <input type="search" placeholder="Search the help center" />
        </label>
      </section>

      <div className="grid grid--4">
        {topics.map((t) => (
          <Card key={t.title} className="topic-card">
            <span className="icon-tile">
              <Icon name={t.icon} color="var(--primary)" />
            </span>
            <h3 className="topic-card__title">{t.title}</h3>
            <p className="topic-card__body">{t.body}</p>
            <button type="button" className="text-link topic-card__link">
              View articles
              <Icon name="arrow-right" size={16} />
            </button>
          </Card>
        ))}
      </div>

      <Card className="help-contact">
        <div>
          <span className="chip">Authorized partners</span>
          <h2 className="help-contact__title">Need more help?</h2>
          <p className="help-contact__body">
            Contact the fictional partner support team for account and portal guidance. Do not send sensitive evidence by
            email.
          </p>
        </div>
        <Button icon="mail">Contact support</Button>
      </Card>
    </>
  );
}
