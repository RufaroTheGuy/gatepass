# GATEPASS — Vehicle Pool Authorization (Next.js + Neon + Auth.js)

A real, deployable version of the vehicle gate-pass app: individual login
accounts for Security, Administration, and the CEO, backed by a Neon
Postgres database.

- **Security** — logs vehicles out/in at the gate, only for approved requests
- **Administration** — creates move requests
- **CEO** — approves or rejects pending requests

Every action is checked twice: the UI hides buttons that don't apply, and
the API routes independently re-check the signed-in user's role and the
request's current status before writing anything. The UI check is just
convenience — the API check is the real security boundary.

## 1. Create your Neon database

1. Go to https://neon.tech and sign up / log in.
2. Click **New Project**. Pick any name and region.
3. On the project dashboard, open **Connection Details** and copy the
   **pooled connection string** (it contains `-pooler` in the hostname).
   It looks like:
   ```
   postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
   ```

## 2. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
- `DATABASE_URL` — paste the Neon connection string from step 1.
- `NEXTAUTH_SECRET` — generate one with `openssl rand -base64 32`.
- `NEXTAUTH_URL` — `http://localhost:3000` for local dev (update this to
  your real domain once deployed).

## 3. Install dependencies

```bash
npm install
```

## 4. Create the database tables

This project uses Drizzle ORM. Generate and apply the migration:

```bash
npm run db:generate   # writes SQL migration files into ./drizzle
npm run db:migrate    # applies them to your Neon database
```

## 5. Seed demo accounts and sample requests

```bash
npm run db:seed
```

This prints three login accounts to your terminal, one per role:

| Role           | Email                   | Password    |
|----------------|-------------------------|-------------|
| Security       | security@gatepass.demo  | security123 |
| Administration | admin@gatepass.demo     | admin123    |
| CEO            | ceo@gatepass.demo       | ceo123      |

**Change these passwords (or delete/re-seed with new ones) before using
this for anything real.** Since you asked for individual named accounts,
in production you'd add a small admin-only "create user" flow, or insert
real employees directly via a one-off script similar to `scripts/seed.ts`.

## 6. Run it locally

```bash
npm run dev
```

Visit http://localhost:3000, sign in as any of the seeded accounts, and
you'll land on a dashboard scoped to that person's role.

## 7. Deploy to Vercel

1. Push this project to a GitHub repo.
2. In Vercel, **Add New Project** → import the repo.
3. Add the same three environment variables from `.env.local` in the
   Vercel project's **Settings → Environment Variables**
   (set `NEXTAUTH_URL` to your Vercel domain, e.g.
   `https://your-app.vercel.app`).
4. Deploy. Vercel + Neon's serverless HTTP driver work well together
   since neither needs a persistent TCP connection.
5. Run `npm run db:migrate` and `npm run db:seed` once, pointed at the
   same `DATABASE_URL` (from your local machine, or a one-off Vercel
   deployment script), to set up the production database.

## Project structure

```
src/
  auth.ts                     NextAuth config (Credentials provider, JWT sessions)
  middleware.ts                protects /dashboard and /api/requests
  db/schema.ts                 Drizzle schema: users, vehicle_requests
  db/index.ts                  Neon + Drizzle client
  lib/requests.ts               data access functions
  app/login/                   sign-in page
  app/dashboard/                role-aware dashboard (server + client component)
  app/api/auth/[...nextauth]/   NextAuth route handler
  app/api/requests/             list/create + approve/reject/gate actions
  components/                  Ticket, Timeline, Stamp, Barcode, Button
scripts/
  seed.ts                       creates the 3 demo accounts + sample data
  migrate.ts                    applies Drizzle migrations
```

## Adding real employees

Right now the only way to create a login is the seed script. A simple
next step: add an `/dashboard/users` page visible only to `admin`, with a
form that calls a new `/api/users` POST route (hash the password with
`bcryptjs`, insert into the `users` table, same pattern as `scripts/seed.ts`).
Happy to build that out — just ask.
