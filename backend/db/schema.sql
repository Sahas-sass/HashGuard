-- HashGuard partner dashboard: Phase 2A schema (orgs, people, sessions, audit).
-- Running this file resets the database: every table is dropped and rebuilt.
--
-- Privacy rule for this database: it holds partner staff accounts and
-- anonymized aggregates only. No victim photos, chat text, names or phone
-- numbers ever belong here.

DROP TABLE IF EXISTS login_attempts, audit_events, sessions, users, organizations CASCADE;
DROP FUNCTION IF EXISTS audit_events_append_only() CASCADE;

-- Partner organizations (NGOs, schools, CERT). Every other row belongs to one,
-- and the API only ever reads rows of the signed-in person's organization.
CREATE TABLE organizations (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  org_type        text NOT NULL,
  focus           text NOT NULL DEFAULT '',
  official_email  text NOT NULL,
  contact_number  text NOT NULL DEFAULT '',
  region          text NOT NULL,
  about           text NOT NULL DEFAULT '',
  verified_at     timestamptz,
  -- Dashboard defaults chosen by the Organization Admin (Settings page).
  default_period_days  int  NOT NULL DEFAULT 30 CHECK (default_period_days IN (7, 30, 90, 365)),
  default_region       text NOT NULL DEFAULT 'All of Sri Lanka',
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Partner staff accounts. Roles match the dashboard's role-based access.
CREATE TABLE users (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id               uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name                 text NOT NULL,
  email                text NOT NULL,
  password_hash        text,             -- null until an invited member sets a password
  role                 text NOT NULL CHECK (role IN (
                         'org_admin', 'program_coordinator', 'response_liaison',
                         'education_officer', 'viewer')),
  status               text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'invited', 'disabled')),
  language             text NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'si', 'ta')),
  password_changed_at  timestamptz,
  -- Which alerts this person wants, e.g. {"threatAlerts": true}. Missing keys use the defaults in the API.
  notification_prefs   jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_active_at       timestamptz,
  -- Invitations: only a SHA-256 hash of the invite link's token is stored.
  invite_token_hash    text UNIQUE,
  invite_expires_at    timestamptz,
  invited_by           uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at           timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_key ON users (lower(email));
CREATE INDEX users_org_idx ON users (org_id);

-- One row per sign-in. The session token carries this id, so a session can be
-- signed out or expire server-side even though the token itself is still valid.
CREATE TABLE sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_agent    text NOT NULL DEFAULT '',
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_seen_at  timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz NOT NULL,
  revoked_at    timestamptz
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

-- Append-only record of access, settings, status changes and exports.
-- Never holds passwords, tokens or evidence.
CREATE TABLE audit_events (
  id          bigserial PRIMARY KEY,
  org_id      uuid REFERENCES organizations(id) ON DELETE CASCADE,  -- null: sign-in for an unknown email
  actor_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  actor_role  text,
  event       text NOT NULL,
  category    text NOT NULL,
  result      text NOT NULL CHECK (result IN ('Success', 'Blocked')),
  details     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_events_org_time_idx ON audit_events (org_id, created_at DESC);

-- The audit log cannot be edited or deleted row by row, by the API or anyone else.
CREATE FUNCTION audit_events_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'audit_events is append-only';
END;
$$;
CREATE TRIGGER audit_events_no_update_delete
  BEFORE UPDATE OR DELETE ON audit_events
  FOR EACH ROW EXECUTE FUNCTION audit_events_append_only();

-- Failed sign-ins, used to lock an email out after repeated wrong passwords.
CREATE TABLE login_attempts (
  id          bigserial PRIMARY KEY,
  email       text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX login_attempts_email_time_idx ON login_attempts (lower(email), created_at DESC);
