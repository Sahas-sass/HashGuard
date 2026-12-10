// Accept an invitation: the link from Team Members opens this page, where the
// new member chooses a password and is signed in.
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { api } from '../api';
import { useAuth, type User } from '../auth';
import { Icon } from '../components/Icon';
import { errorMessage } from '../useApi';
import './login.css';

type Invite = { name: string; email: string; roleLabel: string; organization: string };

export function AcceptInvite() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const { user, adopt } = useAuth();
  const [invite, setInvite] = useState<Invite | null | undefined>(undefined);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Invite>(`/auth/invite/${encodeURIComponent(token)}`)
      .then(setInvite)
      .catch(() => setInvite(null));
  }, [token]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) return setError('The two passwords do not match.');
    setBusy(true);
    setError('');
    try {
      adopt(await api<User>('/auth/invite/accept', { method: 'POST', body: { token, password } }));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth auth--single">
      <section className="auth__panel">
        <form className="auth__form" onSubmit={submit}>
          <span className="auth__brand-inline">
            <span className="logo-mark">
              <Icon name="logo-shield" size={21} color="#fff" />
            </span>
            HashGuard Partner Portal
          </span>
          <span className="auth__badge">Partner invitation</span>
          {invite === undefined ? <p className="auth__subtitle">Checking your invitation…</p> : null}

          {invite === null ? (
            <>
              <h2 className="auth__title">Link not valid</h2>
              <p className="auth__subtitle">
                This invitation has expired, was already used, or was withdrawn. Ask your Organization Admin for a new link.
              </p>
              <Link to="/login" className="auth__link auth__link--center">
                Go to sign in
              </Link>
            </>
          ) : null}

          {invite ? (
            <>
              <h2 className="auth__title">Welcome, {invite.name.split(' ')[0]}</h2>
              <p className="auth__subtitle">
                You are invited to {invite.organization} as <strong>{invite.roleLabel}</strong>. Choose a password to finish.
              </p>
              {user ? (
                <p className="auth__error">You are signed in as {user.email}. Accepting signs you in as {invite.email} instead.</p>
              ) : null}
              {error ? (
                <p className="auth__error" role="alert">
                  {error}
                </p>
              ) : null}

              <label className="field auth__field">
                <span className="field__label">Work email</span>
                <input className="input" type="email" autoComplete="username" readOnly value={invite.email} />
              </label>
              <label className="field auth__field">
                <span className="field__label">New password</span>
                <input
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <label className="field auth__field">
                <span className="field__label">Confirm password</span>
                <input
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </label>
              <p className="auth__hint auth__hint--after">At least 10 characters, with letters and numbers.</p>

              <button type="submit" className="auth__submit" disabled={busy}>
                {busy ? 'Setting up…' : 'Set password and sign in'}
                <Icon name="arrow-right" color="#fff" />
              </button>
            </>
          ) : null}
        </form>
      </section>
    </div>
  );
}
