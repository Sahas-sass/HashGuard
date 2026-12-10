-- HashGuard partner dashboard schema: organizations, people, sessions, audit,
-- anonymized reports, prevention campaigns, resources and notifications.
-- Running this file resets the database: every table is dropped and rebuilt.
--
-- Privacy rule for this database: it holds partner staff accounts and
-- anonymized aggregates only. No victim photos, chat text, names or phone
-- numbers ever belong here.

DROP TABLE IF EXISTS notifications, resources, program_sessions, campaigns, report_events, reports,
  login_attempts, audit_events, sessions, users, organizations CASCADE;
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

-- Anonymized reports. A report arrives from the HashGuard mobile app (or a
-- partner referral) as a category, a platform type and a province only: no
-- images, hashes, messages, names, phone numbers or exact places. The
-- reference id is random and means nothing outside HashGuard.
CREATE TABLE reports (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref              text NOT NULL UNIQUE,
  category         text NOT NULL,
  platform         text NOT NULL,
  province         text NOT NULL,
  channel          text NOT NULL CHECK (channel IN ('Mobile app', 'Partner referral')),
  status           text NOT NULL DEFAULT 'awaiting_review' CHECK (status IN (
                     'awaiting_review', 'in_progress', 'submitted', 'awaiting_response', 'resolved')),
  -- The partner organization responsible for follow-up; null = not yet routed.
  assigned_org_id  uuid REFERENCES organizations(id) ON DELETE SET NULL,
  assigned_team    text NOT NULL DEFAULT '',
  -- Authority the case was handed to (e.g. Sri Lanka CERT), if any.
  handover_to      text,
  received_at      timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_received_idx ON reports (received_at);
CREATE INDEX reports_org_idx ON reports (assigned_org_id, received_at DESC);

-- What happened to a report, step by step. Notes are chosen from fixed,
-- non-identifying phrases; there is no free text.
CREATE TABLE report_events (
  id          bigserial PRIMARY KEY,
  report_id   uuid NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  status      text NOT NULL,
  note        text NOT NULL DEFAULT '',
  actor_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  actor_role  text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX report_events_report_idx ON report_events (report_id, created_at);

-- Prevention campaigns planned by a partner organization.
CREATE TABLE campaigns (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title         text NOT NULL,
  category      text NOT NULL,
  starts_on     date,
  ends_on       date,
  audiences     text[] NOT NULL DEFAULT '{}',
  languages     text[] NOT NULL DEFAULT '{}',
  resource_ids  uuid[] NOT NULL DEFAULT '{}',
  status        text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'completed')),
  created_by    uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on IS NULL OR starts_on IS NULL OR ends_on >= starts_on)
);
CREATE INDEX campaigns_org_idx ON campaigns (org_id, starts_on);

-- Awareness sessions held for a campaign. Counts only, never attendee names.
CREATE TABLE program_sessions (
  id                 bigserial PRIMARY KEY,
  org_id             uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  campaign_id        uuid REFERENCES campaigns(id) ON DELETE SET NULL,
  held_on            date NOT NULL,
  institution_type   text NOT NULL,
  institution_code   text NOT NULL,   -- e.g. "SCH-014": tells institutions apart without naming them
  participants       int NOT NULL CHECK (participants >= 0),
  modules_completed  int NOT NULL CHECK (modules_completed >= 0)
);
CREATE INDEX program_sessions_org_idx ON program_sessions (org_id, held_on);

-- Reviewed education materials, shared by every partner.
CREATE TABLE resources (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE,
  title       text NOT NULL,
  tag         text NOT NULL,
  audience    text NOT NULL CHECK (audience IN ('Students', 'Parents', 'Educators', 'All audiences')),
  languages   text[] NOT NULL,
  minutes     int NOT NULL,
  summary     text NOT NULL,
  body        text[] NOT NULL,            -- paragraphs
  reviewed_at date NOT NULL
);

-- In-portal notifications for one person. Never contain case details.
CREATE TABLE notifications (
  id          bigserial PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        text NOT NULL,              -- matches a notification preference key
  title       text NOT NULL,
  body        text NOT NULL,
  link        text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  read_at     timestamptz
);
CREATE INDEX notifications_user_idx ON notifications (user_id, created_at DESC);
