// User Profile (Figma 12:9857). Changes are kept on this page only.
import { useState } from 'react';

import { initials, useUser } from '../auth';
import { Icon } from '../components/Icon';
import { Badge, Button, Card, CardHeader, PageIntro } from '../components/ui';
import './pages.css';

const security = [
  { icon: 'key-sec', title: 'Password', meta: 'Updated 42 days ago' },
  { icon: 'shield-sec', title: 'Two-step verification', meta: 'Enabled' },
  { icon: 'globe', title: 'Active sessions', meta: '1 current session' },
];

export function Profile() {
  const user = useUser();
  const [saved, setSaved] = useState(false);

  return (
    <>
      <PageIntro
        eyebrow="Your account"
        title="User Profile"
        description="Manage your authorized partner identity and personal preferences."
        actions={
          <Button icon="check-circle-fill" onClick={() => setSaved(true)}>
            {saved ? 'Saved' : 'Save changes'}
          </Button>
        }
      />

      <div className="split">
        <Card>
          <div className="profile-head">
            <span className="profile-head__avatar">{initials(user.name)}</span>
            <div className="profile-head__text">
              <h2 className="profile-head__name">{user.name}</h2>
              <p className="list-row__meta">
                {user.roleLabel} · {user.organization.name}
              </p>
              <Badge tone="success">Active account</Badge>
            </div>
            <button type="button" className="filter-btn">
              <Icon name="pencil" color="var(--text)" />
              Change photo
            </button>
          </div>

          <form className="form-grid" onChange={() => setSaved(false)} onSubmit={(e) => e.preventDefault()}>
            <label className="field">
              <span className="field__label">Display name</span>
              <input className="input input--solid" defaultValue={user.name} />
            </label>
            <label className="field">
              <span className="field__label">Work email</span>
              <input className="input input--solid" type="email" defaultValue={user.email} />
            </label>
            <label className="field">
              <span className="field__label">Preferred language</span>
              <select className="input input--solid" defaultValue={user.language}>
                <option value="en">English</option>
                <option value="si">සිංහල (Sinhala)</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </label>
            <label className="field">
              <span className="field__label">Time zone</span>
              <select className="input input--solid" defaultValue="Asia/Colombo">
                <option value="Asia/Colombo">Asia/Colombo (GMT+5:30)</option>
              </select>
            </label>
          </form>
        </Card>

        <Card>
          <CardHeader title="Account security" />
          <div>
            {security.map((s) => (
              <button key={s.title} type="button" className="list-row security-row">
                <span className="icon-tile icon-tile--sm">
                  <Icon name={s.icon} color="var(--primary)" />
                </span>
                <span className="list-row__body">
                  <span className="security-row__title">{s.title}</span>
                  <span className="list-row__meta">{s.meta}</span>
                </span>
                <Icon name="chevron-right" color="var(--text-subtle)" />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
