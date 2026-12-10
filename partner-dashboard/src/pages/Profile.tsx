// User Profile (Figma 12:9857): your own name, language and account security.
import { useState, type FormEvent } from 'react';

import { api, ApiError } from '../api';
import { initials, useAuth, type User } from '../auth';
import { Icon } from '../components/Icon';
import { Alert, Badge, Button, Card, CardHeader, LoadState, Modal, PageIntro } from '../components/ui';
import { formatDate, formatDateTime, timeAgo } from '../format';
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

  return <ProfileView account={account.data} onSaved={onSaved} />;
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
  const [dialog, setDialog] = useState<'password' | 'sessions' | null>(null);
  const [notice, setNotice] = useState('');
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
      key: 'password' as const,
      icon: 'key-sec',
      title: 'Password',
      meta: account.passwordChangedAt ? `Changed ${changedWhen(account.passwordChangedAt)}` : 'Not set',
    },
    {
      key: 'sessions' as const,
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
          {notice ? <Alert tone="success">{notice}</Alert> : null}
          <div>
            {security.map((s) => (
              <button
                key={s.title}
                type="button"
                className="list-row security-row"
                onClick={() => {
                  setNotice('');
                  setDialog(s.key);
                }}
              >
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

      {dialog === 'password' ? (
        <PasswordDialog
          onClose={(result) => {
            setDialog(null);
            if (!result) return;
            onSaved(result);
            const others = result.otherSessionsSignedOut;
            setNotice(
              others
                ? `Password changed. ${others === 1 ? '1 other session was' : `${others} other sessions were`} signed out.`
                : 'Password changed.',
            );
          }}
        />
      ) : null}
      {dialog === 'sessions' ? (
        <SessionsDialog
          onClose={(remaining) => {
            setDialog(null);
            if (remaining !== undefined && remaining !== account.activeSessions) {
              onSaved({ ...account, activeSessions: remaining });
            }
          }}
        />
      ) : null}
    </>
  );
}

type Session = {
  id: string;
  device: string;
  signedInAt: string;
  lastSeenAt: string;
  expiresAt: string;
  current: boolean;
};

function SessionsDialog({ onClose }: { onClose: (remaining?: number) => void }) {
  const list = useApi<{ sessions: Session[]; idleTimeoutMinutes: number }>('/account/sessions');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const sessions = list.data?.sessions;
  const others = sessions?.filter((s) => !s.current) ?? [];

  const run = async (key: string, request: () => Promise<unknown>) => {
    setBusy(key);
    setError('');
    try {
      await request();
      list.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy('');
    }
  };

  return (
    <Modal
      title="Active sessions"
      description={
        list.data
          ? `Everywhere you are signed in. A session ends after ${list.data.idleTimeoutMinutes} minutes without use.`
          : 'Everywhere you are signed in.'
      }
      onClose={() => onClose(sessions?.length)}
      footer={
        <>
          {others.length > 1 ? (
            <Button
              variant="ghost"
              disabled={!!busy}
              onClick={() => run('all', () => api('/account/sessions/sign-out-others', { method: 'POST' }))}
            >
              {busy === 'all' ? 'Signing out…' : 'Sign out all others'}
            </Button>
          ) : null}
          <Button onClick={() => onClose(sessions?.length)}>Done</Button>
        </>
      }
    >
      {error ? <Alert>{error}</Alert> : null}
      {!sessions ? (
        <LoadState loading={list.loading} error={list.error && errorMessage(list.error)} onRetry={list.reload} />
      ) : (
        <ul className="session-list">
          {sessions.map((s) => (
            <li key={s.id} className="session-row">
              <span className="icon-tile icon-tile--sm">
                <Icon name="globe" color="var(--primary)" />
              </span>
              <span className="list-row__body">
                <span className="security-row__title">
                  {s.device} {s.current ? <Badge tone="success">This session</Badge> : null}
                </span>
                <span className="list-row__meta">
                  Signed in {formatDateTime(s.signedInAt)} · Last active {timeAgo(s.lastSeenAt).toLowerCase()}
                </span>
              </span>
              {s.current ? null : (
                <Button
                  variant="ghost"
                  disabled={!!busy}
                  onClick={() => run(s.id, () => api(`/account/sessions/${s.id}`, { method: 'DELETE' }))}
                >
                  {busy === s.id ? 'Signing out…' : 'Sign out'}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

type PasswordResult = Account & { otherSessionsSignedOut: number };

function PasswordDialog({ onClose }: { onClose: (result?: PasswordResult) => void }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setError('');
    if (form.newPassword !== form.confirm) {
      setErrors({ confirm: 'The two new passwords do not match.' });
      return;
    }
    setBusy(true);
    try {
      const { currentPassword, newPassword } = form;
      onClose(await api<PasswordResult>('/account/password', { method: 'POST', body: { currentPassword, newPassword } }));
    } catch (err) {
      const fields = fieldErrors(err);
      if (Object.keys(fields).length) setErrors(fields);
      else if (err instanceof ApiError && err.code === 'locked') {
        setError(`Too many wrong passwords. Try again in ${String(err.data.minutes ?? 15)} minutes.`);
      } else setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Change password"
      description="Your other signed-in sessions will be signed out. This one stays signed in."
      onClose={() => onClose()}
      footer={
        <>
          <Button variant="ghost" onClick={() => onClose()}>
            Cancel
          </Button>
          <Button type="submit" form="password-form" disabled={busy}>
            {busy ? 'Changing…' : 'Change password'}
          </Button>
        </>
      }
    >
      <form id="password-form" className="modal-form" onSubmit={submit}>
        {error ? <Alert>{error}</Alert> : null}
        <label className="field">
          <span className="field__label">Current password</span>
          <input
            className="input input--solid"
            type="password"
            autoComplete="current-password"
            required
            value={form.currentPassword}
            onChange={set('currentPassword')}
          />
          {errors.currentPassword ? <span className="field__error">{errors.currentPassword}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">New password</span>
          <input
            className="input input--solid"
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
            value={form.newPassword}
            onChange={set('newPassword')}
          />
          <span className="list-row__meta">At least 10 characters, with letters and numbers.</span>
          {errors.newPassword ? <span className="field__error">{errors.newPassword}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">Confirm new password</span>
          <input
            className="input input--solid"
            type="password"
            autoComplete="new-password"
            required
            value={form.confirm}
            onChange={set('confirm')}
          />
          {errors.confirm ? <span className="field__error">{errors.confirm}</span> : null}
        </label>
      </form>
    </Modal>
  );
}
