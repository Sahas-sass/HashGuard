// Team Members (Figma 12:6703): members from the API, invitations, role
// changes and access on/off. Only Organization Admins can change anything;
// the API enforces that, the page only hides what a role cannot use.
import { useMemo, useState, type FormEvent } from 'react';

import { api } from '../api';
import { useAuth, type Permission } from '../auth';
import { timeAgo, formatDate } from '../format';
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  LoadState,
  Modal,
  PageIntro,
  PrivacyStrip,
  SearchField,
  StatCard,
  type BadgeTone,
} from '../components/ui';
import { errorMessage, fieldErrors, useApi } from '../useApi';
import './pages.css';

type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  roleLabel: string;
  permissions: string;
  status: 'active' | 'invited' | 'disabled';
  lastActiveAt: string | null;
  inviteExpiresAt: string | null;
  isSelf: boolean;
};

type RoleInfo = { role: string; label: string; summary: string; permissions: Permission[] };

const permissionLabels: Record<Permission, string> = {
  'analytics.view': 'View anonymized analytics',
  'analytics.export': 'Export analytics',
  'threats.view': 'Threat intelligence',
  'reports.view': 'View permitted reports',
  'reports.update': 'Update report status',
  'campaigns.manage': 'Create and manage campaigns',
  'resources.view': 'Resource library',
  'org.edit': 'Edit organization profile',
  'team.view': 'View team members',
  'team.manage': 'Invite and manage members',
  'audit.view': 'Audit logs and export',
  'settings.manage': 'Organization settings',
};

function statusBadge(m: Member): { tone: BadgeTone; label: string } {
  if (m.status === 'active') return { tone: 'success', label: 'Active' };
  if (m.status === 'disabled') return { tone: 'neutral', label: 'Disabled' };
  const expired = m.inviteExpiresAt && new Date(m.inviteExpiresAt).getTime() < Date.now();
  return expired ? { tone: 'danger', label: 'Invite expired' } : { tone: 'warning', label: 'Invited' };
}

export function Team() {
  const { can } = useAuth();
  const members = useApi<Member[]>('/team');
  const roles = useApi<RoleInfo[]>('/team/roles');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialog, setDialog] = useState<'invite' | 'roles' | { manage: Member } | null>(null);
  const [notice, setNotice] = useState('');
  const manage = can('team.manage');

  const all = useMemo(() => members.data ?? [], [members.data]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (m) =>
        (!q || `${m.name} ${m.email} ${m.roleLabel}`.toLowerCase().includes(q)) &&
        (!roleFilter || m.role === roleFilter) &&
        (!statusFilter || m.status === statusFilter),
    );
  }, [all, query, roleFilter, statusFilter]);

  const close = (message?: string) => {
    setDialog(null);
    if (message) setNotice(message);
    members.reload();
  };

  return (
    <>
      <PageIntro
        eyebrow="Role-based access"
        title="Team Members"
        description="Manage authorized access according to each person’s responsibilities."
        actions={
          <>
            <Button variant="outline" icon="key" onClick={() => setDialog('roles')}>
              Roles &amp; permissions
            </Button>
            {manage ? (
              <Button icon="plus" onClick={() => setDialog('invite')}>
                Invite member
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid--stats">
        <StatCard icon="users" value={all.filter((m) => m.status !== 'disabled').length} label="Team members" />
        <StatCard icon="check-circle" value={all.filter((m) => m.status === 'active').length} label="Active accounts" />
        <StatCard icon="mail" value={all.filter((m) => m.status === 'invited').length} label="Pending invite" />
        <StatCard icon="key-alt" value={roles.data?.length ?? 5} label="Defined roles" />
      </div>

      {notice ? (
        <div className="mb">
          <Alert tone="success">{notice}</Alert>
        </div>
      ) : null}

      <Card>
        <div className="toolbar">
          <SearchField placeholder="Search team members" value={query} onChange={setQuery} />
          <select className="select" aria-label="Filter by role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All roles</option>
            {roles.data?.map((r) => (
              <option key={r.role} value={r.role}>
                {r.label}
              </option>
            ))}
          </select>
          <select className="select" aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="invited">Invited</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>

        {members.error || (members.loading && !members.data) ? (
          <LoadState loading={members.loading} error={members.error && errorMessage(members.error)} onRetry={members.reload} />
        ) : (
          <DataTable<Member>
            caption="Team members"
            rows={rows}
            rowKey={(r) => r.id}
            empty="No members match these filters."
            columns={[
              {
                header: 'Member',
                cell: (r) => (
                  <span className="member-cell">
                    <span className="member-cell__name">
                      {r.name}
                      {r.isSelf ? <span className="member-cell__you">You</span> : null}
                    </span>
                    <span className="member-cell__email">{r.email}</span>
                  </span>
                ),
              },
              { header: 'Organization role', cell: (r) => r.roleLabel },
              { header: 'Assigned permissions', cell: (r) => r.permissions },
              {
                header: 'Status',
                cell: (r) => {
                  const b = statusBadge(r);
                  return <Badge tone={b.tone}>{b.label}</Badge>;
                },
              },
              {
                header: 'Last active',
                cell: (r) =>
                  r.status === 'invited' ? 'Not yet active' : r.lastActiveAt ? timeAgo(r.lastActiveAt) : 'No sign-in yet',
              },
              ...(manage
                ? [
                    {
                      header: 'Actions',
                      cell: (r: Member) =>
                        r.isSelf ? (
                          <span className="list-row__meta">—</span>
                        ) : (
                          <button type="button" className="text-link" onClick={() => setDialog({ manage: r })}>
                            Manage
                          </button>
                        ),
                    },
                  ]
                : []),
            ]}
          />
        )}
      </Card>

      <PrivacyStrip>
        All access changes are logged. Team members only see information and actions permitted by their assigned role.
      </PrivacyStrip>

      {dialog === 'roles' ? <RolesDialog roles={roles.data ?? []} onClose={() => setDialog(null)} /> : null}
      {dialog === 'invite' ? <InviteDialog roles={roles.data ?? []} onClose={close} /> : null}
      {dialog && typeof dialog === 'object' ? (
        <ManageDialog member={dialog.manage} roles={roles.data ?? []} onClose={close} />
      ) : null}
    </>
  );
}

/* ---------- Roles & permissions ---------- */

function RolesDialog({ roles, onClose }: { roles: RoleInfo[]; onClose: () => void }) {
  const perms = Object.keys(permissionLabels) as Permission[];
  return (
    <Modal title="Roles & permissions" description="What each role can see and do. The API checks this on every request." onClose={onClose} wide>
      <div className="table-wrap">
        <table className="table perm-table">
          <caption className="visually-hidden">Permissions by role</caption>
          <thead>
            <tr>
              <th scope="col">Permission</th>
              {roles.map((r) => (
                <th key={r.role} scope="col">
                  {r.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {perms.map((p) => (
              <tr key={p}>
                <td className="is-strong">{permissionLabels[p]}</td>
                {roles.map((r) => (
                  <td key={r.role} className="perm-table__cell">
                    {r.permissions.includes(p) ? (
                      <span className="perm-yes" aria-label="Allowed">
                        ✓
                      </span>
                    ) : (
                      <span className="perm-no" aria-label="Not allowed">
                        –
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

/* ---------- Invite ---------- */

function InviteLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="invite-link">
      <p className="list-row__meta">
        This local build does not send email. Send this link to the new member; it works once and expires in 7 days.
      </p>
      <div className="invite-link__row">
        <input className="input input--solid" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Invite link" />
        <Button
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  );
}

function InviteDialog({ roles, onClose }: { roles: RoleInfo[]; onClose: (message?: string) => void }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'viewer' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ url: string; name: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError('');
    try {
      const res = await api<{ inviteUrl: string; member: Member }>('/team/invite', { method: 'POST', body: form });
      setSent({ url: res.inviteUrl, name: res.member.name });
    } catch (err) {
      const fields = fieldErrors(err);
      if (Object.keys(fields).length) setErrors(fields);
      else setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <Modal
        title="Invitation created"
        description={`${sent.name} appears as Invited until they set a password.`}
        onClose={() => onClose(`Invitation created: ${sent.name}`)}
        footer={<Button onClick={() => onClose(`Invitation created: ${sent.name}`)}>Done</Button>}
      >
        <InviteLink url={sent.url} />
      </Modal>
    );
  }

  return (
    <Modal
      title="Invite member"
      description="They choose their own password from the invite link."
      onClose={() => onClose()}
      footer={
        <>
          <Button variant="ghost" onClick={() => onClose()}>
            Cancel
          </Button>
          <Button type="submit" form="invite-form" disabled={busy}>
            {busy ? 'Creating…' : 'Create invitation'}
          </Button>
        </>
      }
    >
      <form id="invite-form" className="modal-form" onSubmit={submit}>
        {error ? <Alert>{error}</Alert> : null}
        <label className="field">
          <span className="field__label">Full name</span>
          <input className="input input--solid" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {errors.name ? <span className="field__error">{errors.name}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">Work email</span>
          <input
            className="input input--solid"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {errors.email ? <span className="field__error">{errors.email}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">Role</span>
          <select className="input input--solid" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {roles.map((r) => (
              <option key={r.role} value={r.role}>
                {r.label} — {r.summary}
              </option>
            ))}
          </select>
          {errors.role ? <span className="field__error">{errors.role}</span> : null}
        </label>
      </form>
    </Modal>
  );
}

/* ---------- Manage one member ---------- */

function ManageDialog({ member, roles, onClose }: { member: Member; roles: RoleInfo[]; onClose: (message?: string) => void }) {
  const [role, setRole] = useState(member.role);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState('');

  const run = async (action: () => Promise<string | void>) => {
    setBusy(true);
    setError('');
    try {
      const message = await action();
      if (message) onClose(message);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const patch = (body: object) => api<Member>(`/team/${member.id}`, { method: 'PATCH', body });
  const invited = member.status === 'invited';

  return (
    <Modal title={member.name} description={`${member.email} · ${statusBadge(member).label}`} onClose={() => onClose()}>
      {error ? <Alert>{error}</Alert> : null}

      <label className="field">
        <span className="field__label">Role</span>
        <select className="input input--solid" value={role} onChange={(e) => setRole(e.target.value)} disabled={busy}>
          {roles.map((r) => (
            <option key={r.role} value={r.role}>
              {r.label} — {r.summary}
            </option>
          ))}
        </select>
      </label>
      <div className="modal-actions">
        <Button
          disabled={busy || role === member.role}
          onClick={() =>
            run(async () => {
              const m = await patch({ role });
              return `${m.name} is now ${m.roleLabel}.`;
            })
          }
        >
          Save role
        </Button>
      </div>

      <div className="danger-zone">
        {invited ? (
          <>
            <p className="field__label">Invitation</p>
            {link ? <InviteLink url={link} /> : null}
            <div className="danger-zone__row">
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const res = await api<{ inviteUrl: string }>(`/team/${member.id}/resend-invite`, { method: 'POST' });
                    setLink(res.inviteUrl);
                  })
                }
              >
                New invite link
              </Button>
              <Button
                variant="outline"
                className="btn--danger"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await api(`/team/${member.id}`, { method: 'DELETE' });
                    return `Invitation for ${member.name} withdrawn.`;
                  })
                }
              >
                Withdraw invitation
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="field__label">Access</p>
            <p className="list-row__meta">
              {member.status === 'active'
                ? 'Disabling signs them out everywhere at once. Their account and history are kept.'
                : 'Restoring lets them sign in again with their existing password.'}
            </p>
            <div className="danger-zone__row">
              {member.status === 'active' ? (
                <Button
                  variant="outline"
                  className="btn--danger"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await patch({ status: 'disabled' });
                      return `${member.name}’s access is disabled.`;
                    })
                  }
                >
                  Disable access
                </Button>
              ) : (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await patch({ status: 'active' });
                      return `${member.name}’s access is restored.`;
                    })
                  }
                >
                  Restore access
                </Button>
              )}
            </div>
          </>
        )}
      </div>
      {member.inviteExpiresAt && invited ? (
        <p className="list-row__meta">Current link expires {formatDate(member.inviteExpiresAt)}.</p>
      ) : null}
    </Modal>
  );
}
