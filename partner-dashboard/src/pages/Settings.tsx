// Organization Settings (Figma 12:8661).
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../auth';
import { Icon } from '../components/Icon';
import { Card, CardHeader, PageIntro } from '../components/ui';
import './pages.css';

const sections = [
  { icon: 'building', title: 'Organization preferences', body: 'Default region, reporting period, and display options' },
  { icon: 'bell', title: 'Notification preferences', body: 'Choose organization and account alerts' },
  { icon: 'key', title: 'Access management', body: 'Session policy and approved roles' },
  { icon: 'shield-check', title: 'Security settings', body: 'Two-step verification and session controls' },
];

export function Settings() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  return (
    <>
      <PageIntro
        eyebrow="Organization admin"
        title="Organization Settings"
        description="Manage portal preferences, access policies, and data-handling information."
      />

      <div className="split">
        <div className="stack stack--tight">
          {sections.map((s) => (
            <button key={s.title} type="button" className="card setting-card">
              <span className="icon-tile">
                <Icon name={s.icon} color="var(--primary)" />
              </span>
              <span className="list-row__body">
                <span className="setting-card__title">{s.title}</span>
                <span className="list-row__meta">{s.body}</span>
              </span>
              <Icon name="chevron-right" color="var(--text-subtle)" />
            </button>
          ))}
        </div>

        <Card>
          <CardHeader title="Information & support" />
          <nav className="link-list" aria-label="Information and support">
            <Link to="/help" className="link-list__item">
              <Icon name="lock" color="var(--text-body)" />
              Privacy &amp; data handling
              <Icon name="chevron-right" color="var(--text-subtle)" />
            </Link>
            <Link to="/help" className="link-list__item">
              <Icon name="help-circle" color="var(--text-body)" />
              Help center
              <Icon name="chevron-right" color="var(--text-subtle)" />
            </Link>
            <Link to="/profile" className="link-list__item">
              <Icon name="user" color="var(--text-body)" />
              User profile
              <Icon name="chevron-right" color="var(--text-subtle)" />
            </Link>
            <button
              type="button"
              className="link-list__item link-list__item--danger"
              onClick={async () => {
                await signOut();
                navigate('/login');
              }}
            >
              <Icon name="sign-out" color="var(--danger-ink)" />
              Sign out
            </button>
          </nav>
        </Card>
      </div>
    </>
  );
}
