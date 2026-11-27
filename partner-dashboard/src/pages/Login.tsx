// Sign in (Figma: "HashGuard Safety Dashboard" 12:2).
// Frontend prototype: any email and password signs in.
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { demoUser, signIn } from '../auth';
import { Icon } from '../components/Icon';
import './login.css';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(demoUser.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    signIn();
    navigate('/dashboard');
  };

  return (
    <div className="auth">
      <section className="auth__hero" aria-label="About the partner portal">
        <div className="auth__brand">
          <span className="logo-mark">
            <Icon name="logo-shield" size={21} color="#fff" />
          </span>
          <span>
            <span className="auth__name">HashGuard</span>
            <span className="auth__tag">Partner Portal</span>
          </span>
        </div>

        <div className="auth__ring auth__ring--top" />
        <div className="auth__ring auth__ring--bottom" />
        <div className="auth__tiles" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className="auth__copy">
          <span className="auth__pill">
            <Icon name="shield-badge" size={14} color="#fff" />
            Privacy-first intelligence
          </span>
          <h1 className="auth__headline">
            Understand trends.
            <br />
            Protect communities.
          </h1>
          <p className="auth__lead">Responsible digital safety insights for authorized partner organizations.</p>
        </div>

        <div className="auth__note">
          <Icon name="lock" color="#fff" />
          <span>
            <strong>No original images</strong>
            <span>Only anonymized, aggregate data</span>
          </span>
        </div>
      </section>

      <section className="auth__panel">
        <form className="auth__form" onSubmit={submit}>
          <span className="auth__badge">Authorized partners</span>
          <h2 className="auth__title">Welcome back</h2>
          <p className="auth__subtitle">Sign in to the HashGuard Partner Intelligence Portal.</p>

          <label className="field auth__field">
            <span className="field__label">Work email</span>
            <input
              className="input"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="field auth__field">
            <span className="field__label">Password</span>
            <span className="auth__password">
              <input
                className="input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="auth__eye"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((v) => !v)}
              >
                <Icon name="eye" color="var(--text-subtle)" />
              </button>
            </span>
          </label>

          <div className="auth__row">
            <label className="auth__check">
              <input type="checkbox" checked={keepSignedIn} onChange={(e) => setKeepSignedIn(e.target.checked)} />
              Keep me signed in
            </label>
            <button type="button" className="auth__link">
              Forgot password?
            </button>
          </div>

          <button type="submit" className="auth__submit">
            Sign in securely
            <Icon name="arrow-right" color="#fff" />
          </button>

          <p className="auth__access">
            <Icon name="shield-check" size={15} color="#6e5aaa" />
            Access is restricted, role-based, and audited.
          </p>

          <button type="button" className="auth__link auth__link--center">
            Check organization access status
          </button>

          <p className="auth__demo">Demo portal: any email and password will sign in.</p>
        </form>
      </section>
    </div>
  );
}
