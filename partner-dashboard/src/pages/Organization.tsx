// Organization Profile (Figma 12:6068). Fictional demonstration organization.
import { Link } from 'react-router-dom';

import { Icon } from '../components/Icon';
import { Badge, Button, Card, CardHeader, PageIntro } from '../components/ui';
import './pages.css';

const details = [
  ['Official email', 'partners@safenet-demo.org'],
  ['Contact number', '+94 11 000 0000 (fictional)'],
  ['Registered region', 'Western Province, Sri Lanka'],
  ['Organization type', 'NGO / Child-protection'],
  ['Account created', '14 August 2024'],
  ['Verification', 'Verified · 20 August 2024'],
];

const access = [
  { icon: 'pulse-alt', label: 'Aggregated threat insights' },
  { icon: 'megaphone', label: 'Campaign management' },
  { icon: 'doc-alt', label: 'Permitted status monitoring' },
  { icon: 'chart-alt', label: 'Anonymized exports' },
];

export function Organization() {
  return (
    <>
      <PageIntro
        eyebrow="Organization management"
        title="Organization Profile"
        description="Verified information for your authorized partner account."
        actions={<Button icon="pencil-white">Edit profile</Button>}
      />

      <Card className="org-head">
        <span className="org-head__logo">
          <Icon name="building-lg" size={30} color="var(--primary)" />
        </span>
        <div>
          <Badge tone="success" icon="verified">
            Verified partner
          </Badge>
          <h2 className="org-head__name">SafeNet Lanka Foundation</h2>
          <p className="list-row__meta">Non-governmental organization · Child &amp; digital safety</p>
        </div>
        <div className="org-head__actions">
          <Link to="/team" className="btn btn--outline">
            <Icon name="users-alt" />
            Manage team
          </Link>
          <Link to="/team" className="btn btn--ghost">
            <Icon name="key-alt2" />
            Roles &amp; permissions
          </Link>
        </div>
      </Card>

      <div className="split mt">
        <Card>
          <CardHeader title="Organization details" />
          <dl className="detail-grid">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <CardHeader title="About" />
          <p className="about-text">
            A fictional demonstration organization coordinating digital-safety education and non-identifying support
            programs for communities in Sri Lanka.
          </p>
          <h2 className="card-title mt">Portal access</h2>
          <ul className="access-grid">
            {access.map((a) => (
              <li key={a.label}>
                <Icon name={a.icon} color="var(--text-body)" />
                {a.label}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
