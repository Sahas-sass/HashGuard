// Organization Settings (Figma 12:8661): dashboard defaults, your alerts,
// the sign-in policy, and links to your own account security.
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { api } from '../api';
import { useAuth } from '../auth';
import { Icon } from '../components/Icon';
import { Alert, Badge, Button, Card, CardHeader, LoadState, Modal, PageIntro } from '../components/ui';
import { errorMessage, fieldErrors, useApi } from '../useApi';
import './pages.css';

type SettingsData = {
  organization: {
    defaultPeriodDays: number;
    defaultRegion: string;
    canEdit: boolean;
    periods: number[];
    regions: string[];
  };
  notifications: { key: string; label: string; detail: string; enabled: boolean }[];
  policy: {
    idleTimeoutMinutes: number;
    sessionHours: number;
    keepSignedInDays: number;
    maxFailedLogins: number;
    lockoutMinutes: number;
    passwordRule: string;
    roles: string[];
  };
};

type Section = 'organization' | 'notifications' | 'access';

const periodLabel = (days: number) => (days === 365 ? 'Last 12 months' : `Last ${days} days`);

export function Settings() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const settings = useApi<SettingsData>('/settings');
  const [open, setOpen] = useState<Section | null>(null);
  const [notice, setNotice] = useState('');
  const data = settings.data;

  const enabledAlerts = data?.notifications.filter((n) => n.enabled).length;
  const sections: { key: Section | 'security'; icon: string; title: string; body: string }[] = [
    {
      key: 'organization',
      icon: 'building',
      title: 'Organization preferences',
      body: data
        ? `Dashboards open on ${periodLabel(data.organization.defaultPeriodDays).toLowerCase()} · ${data.organization.defaultRegion}`
        : 'Default region and reporting period',
    },
    {
      key: 'notifications',
      icon: 'bell',
      title: 'Notification preferences',
      body: data ? `${enabledAlerts} of ${data.notifications.length} alerts on` : 'Choose which alerts you receive',
    },
    { key: 'access', icon: 'key', title: 'Access management', body: 'Session policy and approved roles' },
    { key: 'security', icon: 'shield-check', title: 'Security settings', body: 'Your password and signed-in sessions' },
  ];

  const saved = (next: SettingsData, message: string) => {
    settings.setData(next);
    setNotice(message);
  };

  return (
    <>
      <PageIntro
        eyebrow="Portal settings"
        title="Organization Settings"
        description="Manage portal preferences, access policies, and data-handling information."
      />

      <div className="split">
        <div className="stack stack--tight">
          {notice ? <Alert tone="success">{notice}</Alert> : null}
          {settings.error ? <LoadState error={errorMessage(settings.error)} onRetry={settings.reload} /> : null}
          {sections.map((s) => (
            <button
              key={s.key}
              type="button"
              className="card setting-card"
              disabled={s.key !== 'security' && !data}
              onClick={() => {
                setNotice('');
                if (s.key === 'security') navigate('/profile');
                else setOpen(s.key);
              }}
            >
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

      {data && open === 'organization' ? (
        <OrganizationDialog
          settings={data}
          onClose={(next) => {
            setOpen(null);
            if (next) saved(next, 'Organization preferences saved.');
          }}
        />
      ) : null}
      {data && open === 'notifications' ? (
        <NotificationsDialog
          settings={data}
          onChange={(next) => settings.setData(next)}
          onClose={() => setOpen(null)}
        />
      ) : null}
      {data && open === 'access' ? <AccessDialog settings={data} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

function OrganizationDialog({ settings, onClose }: { settings: SettingsData; onClose: (next?: SettingsData) => void }) {
  const org = settings.organization;
  const [form, setForm] = useState({ defaultPeriodDays: org.defaultPeriodDays, defaultRegion: org.defaultRegion });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError('');
    try {
      onClose(await api<SettingsData>('/settings/organization', { method: 'PATCH', body: form }));
    } catch (err) {
      const fields = fieldErrors(err);
      if (Object.keys(fields).length) setErrors(fields);
      else setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Organization preferences"
      description="What every member's dashboards show when they first open."
      onClose={() => onClose()}
      footer={
        org.canEdit ? (
          <>
            <Button variant="ghost" onClick={() => onClose()}>
              Cancel
            </Button>
            <Button type="submit" form="org-settings-form" disabled={busy}>
              {busy ? 'Saving…' : 'Save preferences'}
            </Button>
          </>
        ) : (
          <Button onClick={() => onClose()}>Close</Button>
        )
      }
    >
      <form id="org-settings-form" className="modal-form" onSubmit={submit}>
        {error ? <Alert>{error}</Alert> : null}
        {org.canEdit ? null : <Alert tone="info">Only an Organization Admin can change these.</Alert>}
        <label className="field">
          <span className="field__label">Default reporting period</span>
          <select
            className="input input--solid"
            disabled={!org.canEdit}
            value={form.defaultPeriodDays}
            onChange={(e) => setForm({ ...form, defaultPeriodDays: Number(e.target.value) })}
          >
            {org.periods.map((p) => (
              <option key={p} value={p}>
                {periodLabel(p)}
              </option>
            ))}
          </select>
          {errors.defaultPeriodDays ? <span className="field__error">{errors.defaultPeriodDays}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">Default region</span>
          <select
            className="input input--solid"
            disabled={!org.canEdit}
            value={form.defaultRegion}
            onChange={(e) => setForm({ ...form, defaultRegion: e.target.value })}
          >
            {org.regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {errors.defaultRegion ? <span className="field__error">{errors.defaultRegion}</span> : null}
        </label>
        <p className="list-row__meta">
          Small counts are always hidden on every dashboard, whatever the period or region, so no one can be identified.
        </p>
      </form>
    </Modal>
  );
}

function NotificationsDialog({
  settings,
  onChange,
  onClose,
}: {
  settings: SettingsData;
  onChange: (next: SettingsData) => void;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const toggle = async (key: string, enabled: boolean) => {
    setBusy(key);
    setError('');
    try {
      onChange(await api<SettingsData>('/settings/notifications', { method: 'PATCH', body: { [key]: enabled } }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy('');
    }
  };

  return (
    <Modal
      title="Notification preferences"
      description="Your own choices. Changes save as you go and do not affect other members."
      onClose={onClose}
      footer={<Button onClick={onClose}>Done</Button>}
    >
      {error ? <Alert>{error}</Alert> : null}
      <ul className="pref-list">
        {settings.notifications.map((n) => (
          <li key={n.key}>
            <label className="pref-row">
              <input
                type="checkbox"
                checked={n.enabled}
                disabled={busy === n.key}
                onChange={(e) => toggle(n.key, e.target.checked)}
              />
              <span className="list-row__body">
                <span className="security-row__title">{n.label}</span>
                <span className="list-row__meta">{n.detail}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

function AccessDialog({ settings, onClose }: { settings: SettingsData; onClose: () => void }) {
  const { can } = useAuth();
  const p = settings.policy;
  const rules = [
    ['Idle sign-out', `After ${p.idleTimeoutMinutes} minutes without use`],
    ['Session length', `${p.sessionHours} hours, or ${p.keepSignedInDays} days with “Keep me signed in”`],
    ['Wrong passwords', `Locked for ${p.lockoutMinutes} minutes after ${p.maxFailedLogins} attempts`],
    ['Passwords', p.passwordRule],
    ['Password change', 'Signs out every other session'],
  ];

  return (
    <Modal
      title="Access management"
      description="The sign-in policy every member of your organization follows."
      onClose={onClose}
      footer={
        <>
          {can('team.view') ? (
            <Link to="/team" className="btn btn--ghost">
              Manage team roles
            </Link>
          ) : null}
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      <dl className="policy-list">
        {rules.map(([term, value]) => (
          <div key={term} className="policy-list__row">
            <dt className="list-row__meta">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="field__label">Approved roles</p>
      <div className="badge-row">
        {p.roles.map((r) => (
          <Badge key={r} tone="neutral">
            {r}
          </Badge>
        ))}
      </div>
    </Modal>
  );
}
