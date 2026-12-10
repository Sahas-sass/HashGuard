# HashGuard backend (local)

Local API for the partner dashboard: Node + Express + PostgreSQL.
It holds partner staff accounts, sessions, the audit log and, later,
anonymized aggregates. It never holds photos, chat text, names or phone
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

`tharindu@safenet-demo.org` (Education Officer) is invited but has not set a
password, so it cannot sign in.

## How sign-in works

- Passwords are stored as bcrypt hashes.
- A session is a signed JWT in an httpOnly cookie (the browser's scripts
  cannot read it), backed by a row in `sessions` so it can be signed out
  server-side.
- Sessions end after 30 minutes without activity, or after 8 hours
  (7 days with "Keep me signed in").
- 5 wrong passwords for an email lock it for 15 minutes.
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
| `npm run typecheck` | TypeScript check |
