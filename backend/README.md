# HashGuard backend (local)

Local API for the partner dashboard: Node + Express + PostgreSQL.
It holds partner staff accounts, sessions, the audit log, anonymized
reports, safety programs and notifications. It never holds photos, chat text, names or phone
numbers of the people HashGuard protects.

## First run

1. Install PostgreSQL (tested with 18) and make sure its service is running.
2. In this folder, set the database password in `.env` (copy `.env.example`
   if `.env` does not exist yet):
   ```
   PGPASSWORD=<your postgres password>
   JWT_SECRET=<any long random string>
   ```
3. Install and build the database:
   ```
   npm install
   npm run db:setup
   ```
   This creates the `hashguard` database and fills it with fictional demo
   data. Running it again resets everything.
4. Start the API and the dashboard together:
   ```
   npm run dev:all
   ```
   Then open http://localhost:5173.

Demo accounts (password `HashGuard@2026`):

| Email | Role |
|---|---|
| malith@safenet-demo.org | Organization Admin |
| dinithi@safenet-demo.org | Program Coordinator |
| ayesha@safenet-demo.org | Response Liaison |
| viewer@safenet-demo.org | Viewer |
| ruwan@safenet-demo.org | Education Officer |
| sanduni@safenet-demo.org | Response Liaison |

`kasun@safenet-demo.org` (Viewer) is disabled, so it cannot sign in.

`tharindu@safenet-demo.org` (Education Officer) is invited but has not set a
password yet. `npm run db:setup` prints the invite link for that account.

A second organization, **Lanka Schools Safety Network**
(`admin@schools-demo.org`, plus `pradeep@`, `fathima@` and `chamari@` at the
same domain, same password), exists to show that partners never see each
other's data. It has its own cases, campaigns, notifications and audit log.

The demo data is about 1,800 fictional reports over the past year, with a
three-week blackmail wave and rising AI-manipulated content. It also has 14
campaigns with about 80 sessions, 9 resources, notifications, and 90 days of
audit history (sign-ins, case updates, exports, a few failed sign-ins).

## What the API covers

| Endpoint | Who | What |
|---|---|---|
| `/api/auth/*` | anyone | sign in/out, current person, accept an invitation |
| `GET /api/organization` | signed in | the person's own organization |
| `PATCH /api/organization` | Organization Admin | edit contact email, number, region, about |
| `GET /api/team` | Admin, Program Coordinator | members of the organization |
| `POST /api/team/invite`, `PATCH/DELETE /api/team/:id` | Organization Admin | invite, change role, disable/restore, withdraw invite |
| `GET /api/audit`, `/api/audit/export` | Organization Admin | filtered, paged audit log and signed CSV export |
| `GET/PATCH /api/account` | signed in | your own profile: name and language |
| `POST /api/account/password` | signed in | change your password; signs out your other sessions |
| `GET /api/account/sessions`, `DELETE /api/account/sessions/:id`, `POST /api/account/sessions/sign-out-others` | signed in | see where you are signed in and sign out other devices |
| `GET /api/settings`, `PATCH /api/settings/notifications` | signed in | dashboard defaults, sign-in policy, your own alert choices |
| `PATCH /api/settings/organization` | Organization Admin | default reporting period and region |
| `GET /api/analytics/overview`, `/regions`, `/export` | analytics.view (export: analytics.export) | KPIs, trends, categories, platforms, provinces, signed CSV |
| `GET /api/analytics/threats` | threats.view | rising concern-and-platform patterns |
| `GET /api/reports`, `/export`, `/:id` | reports.view | your organization's cases, summary CSV, case timeline |
| `PATCH /api/reports/:id` | reports.update | move a case on, or hand it to an authority |
| `GET/POST /api/campaigns`, `PATCH/DELETE /api/campaigns/:id` | campaigns.view / campaigns.manage | campaigns: drafts, publish, complete |
| `POST /api/campaigns/:id/sessions` | campaigns.manage | log an awareness session (counts only) |
| `GET /api/resources`, `/:slug` | resources.view | reviewed awareness materials |
| `GET /api/notifications`, `/unread`, `POST /:id/read`, `/read-all` | signed in | your own notifications |
| `POST /api/ingest/reports` | the mobile app (shared key) | receive an anonymized report |

Every query is limited to the signed-in person's organization. Nobody can
change their own role or access, so an organization always keeps an admin.

There is no email server in the local build: inviting someone shows a
one-time link (valid 7 days) to send them yourself. Only a hash of the link's
token is stored.

## Privacy rules in the API

- **k-anonymity:** any count below 5 leaves the server as `null` and shows
  as “<5”. If hiding one count would let it be worked out from a total, the
  next smallest is hidden too (`src/privacy.ts`).
- **No misleading change:** a % change is only given when the previous period
  is fully covered by data.
- **Zero-image intake:** `/api/ingest/reports` accepts only `category`,
  `platform`, `province` and `channel`, each from a fixed list. Any other
  field (an image, a hash, text, a name, a location) rejects the whole
  report. The body is capped at 2 KB and intake at 60 reports a minute.
  Set `INGEST_KEY` (32+ characters) in `.env` to turn it on; the app sends it
  in the `x-hashguard-ingest-key` header.
- **Case notes** come from a fixed list, so nobody can type personal details.

## Checking a signed export

Audit, analytics and case exports end with a line holding an HMAC-SHA256 signature of everything above
it. To check that a file has not been edited:

```
npm run verify-export -- path/to/hashguard-audit-2026-12-10.csv
```

The check uses `JWT_SECRET`, so it only works with the same `.env` that
produced the export.

## How sign-in works

- Passwords are stored as bcrypt hashes.
- A session is a signed JWT in an httpOnly cookie (the browser's scripts
  cannot read it), backed by a row in `sessions` so it can be signed out
  server-side.
- Sessions end after 30 minutes without activity, or after 8 hours
  (7 days with "Keep me signed in").
- 5 wrong passwords for an email lock it for 15 minutes. Wrong current
  passwords on the change-password form count toward the same limit.
- Changing your password signs out all your other sessions.
- Every sign-in, sign-out, failure and blocked action is written to
  `audit_events`. A database trigger stops anyone from changing or deleting
  audit rows.
- Each role's permissions are in `src/roles.ts`. The API checks them on every
  request.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | API only, restarts on change (port 4000) |
| `npm run dev:all` | API and dashboard together |
| `npm run db:setup` | Create / reset the database with demo data |
| `npm run verify-export -- <file>` | Check a signed audit export |
| `npm test` | Unit tests (privacy rules, zero-image intake) |
| `npm run typecheck` | TypeScript check |
