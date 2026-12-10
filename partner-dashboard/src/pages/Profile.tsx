// User Profile (Figma 12:9857): your own name, language and account security.
import { useState, type FormEvent } from 'react';

import { api } from '../api';
import { initials, useAuth, type User } from '../auth';
import { Icon } from '../components/Icon';
import { Alert, Badge, Button, Card, CardHeader, LoadState, PageIntro } from '../components/ui';
import { formatDate, timeAgo } from '../format';
import { errorMessage, fieldErrors, useApi } from '../useApi';
import './pages.css';

export type Account = User & {
  status: string;
  createdAt: string;
  passwordChangedAt: string | null;
  activeSessions: number;
  timeZone: string;
};

export function Profile() {
  const { adopt } = useAuth();
  const account = useApi<Account>('/account');

  if (!account.data) {
    return (
      <>
        <PageIntro eyebrow="Your account" title="User Profile" description="Manage your authorized partner identity and personal preferences." />
        <LoadState loading={account.loading} error={account.error && errorMessage(account.error)} onRetry={account.reload} />
      </>
    );
  }

  const onSaved = (next: Account) => {
    account.setData(next);
    adopt(next);
  };

  return <ProfileView key={account.data.name + account.data.language} account={account.data} onSaved={onSaved} />;
}

/** "just now", "3 days ago", "on 29 October 2026". */
function changedWhen(iso: string): string {
  const ago = timeAgo(iso);
  if (ago === 'Now') return 'just now';
  if (ago === 'Yesterday') return 'yesterday';
  return /ago$/.test(ago) ? ago : `on ${ago}`;
}

function ProfileView({ account, onSaved }: { account: Account; onSaved: (a: Account) => void }) {
  const [form, setForm] = useState({ name: account.name, language: account.language });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const dirty = form.name.trim() !== account.name || form.language !== account.language;

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm({ ...form, [key]: e.target.value });
    setSaved(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError('');
    try {
      onSaved(await api<Account>('/account', { method: 'PATCH', body: form }));
      setSaved(true);
    } catch (err) {
      const fields = fieldErrors(err);
      if (Object.keys(fields).length) setErrors(fields);
      else setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const security = [
    {
      icon: 'key-sec',
      title: 'Password',
      meta: account.passwordChangedAt ? `Changed ${changedWhen(account.passwordChangedAt)}` : 'Not set',
    },
    {
      icon: 'globe',
      title: 'Active sessions',
      meta: account.activeSessions === 1 ? '1 signed-in session' : `${account.activeSessions} signed-in sessions`,
    },
  ];

  return (
    <>
      <PageIntro
        eyebrow="Your account"
        title="User Profile"
        description="Manage your authorized partner identity and personal preferences."
        actions={
          <Button type="submit" form="profile-form" icon="check-circle-fill" disabled={busy || !dirty}>
            {busy ? 'Saving…' : saved && !dirty ? 'Saved' : 'Save changes'}
          </Button>
        }
      />

      <div className="split">
        <Card>
          <div className="profile-head">
            <span className="profile-head__avatar">{initials(account.name)}</span>
            <div className="profile-head__text">
              <h2 className="profile-head__name">{account.name}</h2>
              <p className="list-row__meta">
                {account.roleLabel} · {account.organization.name}
              </p>
              <Badge tone="success">Active account</Badge>
            </div>
          </div>

          <form id="profile-form" className="form-grid" onSubmit={submit}>
            {error ? <Alert>{error}</Alert> : null}
            {saved && !dirty ? <Alert tone="success">Your profile was saved.</Alert> : null}
            <label className="field">
              <span className="field__label">Display name</span>
              <input className="input input--solid" required maxLength={80} value={form.name} onChange={set('name')} />
              {errors.name ? <span className="field__error">{errors.name}</span> : null}
            </label>
            <label className="field">
              <span className="field__label">Work email</span>
              <input className="input input--solid" type="email" value={account.email} readOnly aria-describedby="email-hint" />
              <span id="email-hint" className="list-row__meta">
                Your sign-in email. Ask your Organization Admin to change it.
              </span>
            </label>
            <label className="field">
              <span className="field__label">Preferred language</span>
              <select className="input input--solid" value={form.language} onChange={set('language')}>
                <option value="en">English</option>
                <option value="si">සිංහල (Sinhala)</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
              {errors.language ? <span className="field__error">{errors.language}</span> : null}
            </label>
            <label className="field">
              <span className="field__label">Time zone</span>
              <select className="input input--solid" value={account.timeZone} disabled>
                <option value="Asia/Colombo">Asia/Colombo (GMT+5:30)</option>
              </select>
            </label>
          </form>
          <p className="list-row__meta">Member since {formatDate(account.createdAt)}</p>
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
