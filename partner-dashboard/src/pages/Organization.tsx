// Organization Profile (Figma 12:6068): the signed-in person's partner
// organization from the API. Organization Admins can edit contact details;
// name, type and verification are set by HashGuard when a partner is verified.
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../api';
import { useAuth } from '../auth';
import { Icon } from '../components/Icon';
import { Alert, Badge, Button, Card, CardHeader, LoadState, Modal, PageIntro } from '../components/ui';
import { formatDate } from '../format';
import { errorMessage, fieldErrors, useApi } from '../useApi';
import './pages.css';

type Org = {
  id: string;
  name: string;
  orgType: string;
  focus: string;
  officialEmail: string;
  contactNumber: string;
  region: string;
  about: string;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  activeMembers: number;
  provinces: string[];
};

const access = [
  { icon: 'pulse-alt', label: 'Aggregated threat insights' },
  { icon: 'megaphone', label: 'Campaign management' },
  { icon: 'doc-alt', label: 'Permitted status monitoring' },
  { icon: 'chart-alt', label: 'Anonymized exports' },
];

export function Organization() {
  const { can } = useAuth();
  const org = useApi<Org>('/organization');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!org.data) {
    return (
      <>
        <PageIntro eyebrow="Organization management" title="Organization Profile" description="Verified information for your authorized partner account." />
        <Card>
          <LoadState loading={org.loading} error={org.error && errorMessage(org.error)} onRetry={org.reload} />
        </Card>
      </>
    );
  }

  const o = org.data;
  const details: [string, string][] = [
    ['Official email', o.officialEmail],
    ['Contact number', o.contactNumber || '—'],
    ['Registered region', o.region],
    ['Organization type', o.orgType],
    ['Account created', formatDate(o.createdAt)],
    ['Verification', o.verifiedAt ? `Verified · ${formatDate(o.verifiedAt)}` : 'Pending verification'],
  ];

  return (
    <>
      <PageIntro
        eyebrow="Organization management"
        title="Organization Profile"
        description="Verified information for your authorized partner account."
        actions={
          can('org.edit') ? (
            <Button icon="pencil-white" onClick={() => setEditing(true)}>
              Edit profile
            </Button>
          ) : null
        }
      />

      {saved ? (
        <div className="mb">
          <Alert tone="success">Organization profile saved. The change is recorded in the audit log.</Alert>
        </div>
      ) : null}

      <Card className="org-head">
        <span className="org-head__logo">
          <Icon name="building-lg" size={30} color="var(--primary)" />
        </span>
        <div>
          {o.verifiedAt ? (
            <Badge tone="success" icon="verified">
              Verified partner
            </Badge>
          ) : (
            <Badge tone="warning">Pending verification</Badge>
          )}
          <h2 className="org-head__name">{o.name}</h2>
          <p className="list-row__meta">
            {o.focus} · {o.activeMembers} active {o.activeMembers === 1 ? 'member' : 'members'}
          </p>
        </div>
        {can('team.view') ? (
          <div className="org-head__actions">
            <Link to="/team" className="btn btn--outline">
              <Icon name="users-alt" />
              Manage team
            </Link>
          </div>
        ) : null}
      </Card>

      <div className="split mt">
        <Card>
          <CardHeader title="Organization details" subtitle={`Last updated ${formatDate(o.updatedAt)}`} />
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
          <p className="about-text">{o.about || 'No description yet.'}</p>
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

      {editing ? (
        <EditDialog
          org={o}
          onClose={(updated) => {
            setEditing(false);
            if (updated) {
              org.setData(updated);
              setSaved(true);
            }
          }}
        />
      ) : null}
    </>
  );
}

function EditDialog({ org, onClose }: { org: Org; onClose: (updated?: Org) => void }) {
  const [form, setForm] = useState({
    officialEmail: org.officialEmail,
    contactNumber: org.contactNumber,
    region: org.region.replace(/, Sri Lanka$/, ''),
    about: org.about,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError('');
    try {
      onClose(await api<Org>('/organization', { method: 'PATCH', body: form }));
    } catch (err) {
      const fields = fieldErrors(err);
      if (Object.keys(fields).length) setErrors(fields);
      else setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Edit organization profile"
      description="Name, type and verification are managed by HashGuard. Contact HashGuard support to change them."
      onClose={() => onClose()}
      footer={
        <>
          <Button variant="ghost" onClick={() => onClose()}>
            Cancel
          </Button>
          <Button type="submit" form="org-form" disabled={busy}>
            {busy ? 'Saving…' : 'Save changes'}
          </Button>
        </>
      }
    >
      <form id="org-form" className="modal-form" onSubmit={submit}>
        {error ? <Alert>{error}</Alert> : null}
        <label className="field">
          <span className="field__label">Official email</span>
          <input className="input input--solid" type="email" required value={form.officialEmail} onChange={set('officialEmail')} />
          {errors.officialEmail ? <span className="field__error">{errors.officialEmail}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">Contact number</span>
          <input className="input input--solid" type="tel" value={form.contactNumber} onChange={set('contactNumber')} />
          {errors.contactNumber ? <span className="field__error">{errors.contactNumber}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">Registered region</span>
          <select className="input input--solid" value={form.region} onChange={set('region')}>
            {org.provinces.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {errors.region ? <span className="field__error">{errors.region}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">About</span>
          <textarea className="input input--solid" maxLength={600} value={form.about} onChange={set('about')} />
          <span className="list-row__meta">{form.about.length}/600</span>
        </label>
      </form>
    </Modal>
  );
}
