# LendLoop

**Borrow what you need. Lend what you don't.**

A neighborhood tool-lending board with automated workflows, built as a
take-home assignment. Neighbors list tools they are willing to lend, request
to borrow from each other, and receive automated notifications and overdue
reminders handled by n8n.

## Stack

- **Next.js (App Router) + TypeScript** — UI and routing
- **Clerk** — authentication
- **Convex** — data + backend logic (queries, mutations, HTTP actions)
- **n8n** — workflow automation (self-hosted via Docker, or n8n Cloud)
- **Tailwind CSS** — design system in `components/ui.tsx` (cards, badges,
  category icons as inline SVG, stat tiles, empty/loading states)

## Design

- **Landing page** (`/`): gradient hero with live tool count and a preview
  board, how-it-works, category chips, the public name + category tool grid,
  CTA band and footer.
- **Signed-in app**: left sidebar shell (Browse tools, My listings, My
  requests, Incoming requests, Admin for admins) with active states and a
  user card; collapses to a top bar with a horizontal menu on mobile. Each
  page has a stat header, polished cards, status badges and empty states.
- **Auth pages** (`/sign-in`, `/sign-up`): branded split layout around
  Clerk's components, with Clerk `appearance` themed to match (emerald
  primary, rounded cards).

## Features

- **Public page** (`/`): LendLoop name + tagline, read-only list of available
  tools (**name + category only, no owner details**), and a
  "Sign in to lend or borrow" button wired to Clerk.
- **Signed-in users** can:
  - list a tool (name, category — power tools / garden / kitchen / camping /
    cleaning / electronics / other — condition, short description),
    edit/pause/delete
    their own listings;
  - browse all tools with availability status, filterable by category;
  - request to borrow a tool for a date range;
  - approve/decline requests on their own tools;
  - mark a loan as returned.
  - Views: **Browse tools**, **My listings**, **My requests**,
    **Incoming requests**.
- **Roles** (enforced in Convex functions, not only the UI):
  - `admin` — remove any listing, view all loans, mark a lender
    **Trusted Lender**;
  - `user` — create/edit/delete only their own listings, act only on
    requests involving their own tools or their own borrowing.
- **Automation activity** is shown next to each loan in the UI
  (e.g. "Overdue reminder sent (reminder #1) · 2 days ago").

## Architecture

```
Browser ── Next.js (Vercel) ── Clerk (auth, JWT template "convex")
                │
                └── Convex ── queries/mutations (RBAC via Clerk identity)
                        │
                        ├── scheduler ── signed webhook ──► n8n
                        │        (request created / approved / declined / returned)
                        │
                        └── HTTP actions ◄── signed fetch + idempotent
                                write-back ── n8n daily overdue workflow
```

- `convex/schema.ts` — `users`, `tools`, `loans` (a borrow request becomes a
  loan when approved), `automationActivity`.
- `convex/tools.ts`, `convex/loans.ts`, `convex/users.ts` — all business
  rules and role checks live here, server-side.
- `convex/automation.ts` — Convex → n8n signed webhook (internal action,
  scheduled from mutations so request handling never blocks on n8n).
- `convex/http.ts` — n8n → Convex endpoints:
  `GET /n8n/overdue-loans`, `POST /n8n/reminder-sent`.
- `n8n/*.json` — exported workflows (see below).
- `convex/_generated/` contains placeholder stubs so the repo typechecks
  before first setup; `npx convex dev` regenerates the real typed code.

## n8n workflows

Import all three files from `n8n/` into n8n (Workflows → Import from File),
then activate them and set the **Error handler** as the error workflow in
the other two workflows' settings:

1. **`request-notification.json`** — Webhook trigger. Verifies the
   HMAC-SHA256 signature from Convex, then notifies the relevant user
   (mock/logged node — swap for Email/Slack/Discord). Only the fields the
   message needs are in the payload.
2. **`overdue-reminders.json`** — Daily 09:00 schedule. Fetches overdue
   loans from the Convex HTTP endpoint (signed), sends a reminder per
   borrower (mock/logged), then writes the reminder status back to Convex
   (signed, **idempotent** — retries reuse
   `reminder:<loanId>:<yyyy-mm-dd>` so no duplicate reminders/records).
   Fetch and write-back nodes retry 3× with backoff.
3. **`error-handler.json`** — Error Trigger that logs/alerts on any
   workflow failure so failures are visible, never silent.

### Webhook security (both directions)

- Shared secret: `N8N_SHARED_SECRET` in Convex env vars, the same value as
  `LENDLOOP_SHARED_SECRET` in the n8n environment. **Never** in code or in
  the exported workflow JSON (the JSON reads it via `$env`).
- Signature: hex HMAC-SHA256 over `` `${timestamp}.${body}` ``, sent as
  `x-lendloop-signature` with `x-lendloop-timestamp`. Receivers verify with
  a constant-time comparison and reject timestamps older than 5 minutes
  (replay protection).
- Write-backs are idempotent via `idempotencyKey` (unique index in Convex).

## Local setup

Prerequisites: Node 20+, Docker (for n8n), a free Clerk account, a free
Convex account.

### 1. Install

```bash
npm install
cp .env.example .env.local
```

### 2. Clerk

1. Create an application named **LendLoop** at https://dashboard.clerk.com
2. Copy the publishable + secret keys into `.env.local`.
3. **JWT templates** → New template → **Convex** (name it `convex`).
   Copy the **Issuer** URL — you need it as `CLERK_JWT_ISSUER_DOMAIN`.

### 3. Convex

```bash
npx convex dev   # creates the project, writes NEXT_PUBLIC_CONVEX_URL, regenerates convex/_generated
```

In the Convex dashboard (Settings → Environment Variables) set:

| Variable | Value |
| --- | --- |
| `CLERK_JWT_ISSUER_DOMAIN` | Clerk JWT template issuer, e.g. `https://your-app.clerk.accounts.dev` |
| `ADMIN_CLERK_USER_IDS` | comma-separated Clerk user ids that get the `admin` role (optional; see below) |
| `N8N_WEBHOOK_URL` | n8n production webhook URL, e.g. `https://your-n8n.example.com/webhook/lendloop-request-notification` |
| `N8N_SHARED_SECRET` | long random string (same value as n8n's `LENDLOOP_SHARED_SECRET`) |
| `SEED_SECRET` | long random string, used once to seed demo data |

### 4. n8n (self-hosted)

```bash
cp .env.example .env   # set CONVEX_HTTP_URL, LENDLOOP_SHARED_SECRET, WEBHOOK_URL
docker compose up -d   # n8n UI at http://localhost:5678
```

`CONVEX_HTTP_URL` is your Convex **site** URL
(`https://<deployment>.convex.site`, shown in the Convex dashboard).
For local development Convex must be able to reach n8n's webhook, so expose
n8n with a tunnel (cloudflared/ngrok) and set `WEBHOOK_URL` + Convex's
`N8N_WEBHOOK_URL` to the tunnel URL. n8n Cloud works too — set the same two
environment variables there.

Then import the three workflows from `n8n/`, activate them, and set the
error workflow.

### 5. Run + seed demo data

```bash
npm run dev
```

Seed demo listings (so the public page is not empty) — once, guarded by
`SEED_SECRET`, safe to re-run:

```bash
npx convex run seed:seedDemoData '{"secret":"<your SEED_SECRET>"}'
```

### Demo user / admin accounts

No credentials are baked into this repo. To create demo accounts for a
reviewer:

1. Sign up two users through the app (e.g. `demo-user@…`, `demo-admin@…`
   mailboxes you control) and set their passwords in Clerk.
2. Make the admin: either set `publicMetadata: { "role": "admin" }` on that
   user in the Clerk dashboard (the Convex JWT template passes it through
   as a `role` claim), **or** add their Clerk user id to
   `ADMIN_CLERK_USER_IDS` in Convex env vars. The role syncs on next sign-in.
3. Share the demo logins with the reviewer through the submission email —
   never commit them.

## Environment variables

See `.env.example`. Summary:

- **Next.js / Vercel**: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`,
  `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CONVEX_URL`.
- **Convex dashboard**: `CLERK_JWT_ISSUER_DOMAIN`, `ADMIN_CLERK_USER_IDS`,
  `N8N_WEBHOOK_URL`, `N8N_SHARED_SECRET`, `SEED_SECRET`.
- **n8n**: `CONVEX_HTTP_URL`, `LENDLOOP_SHARED_SECRET` (same value as
  Convex's `N8N_SHARED_SECRET`), `WEBHOOK_URL`.

## Deploying (Vercel)

1. Push this repo to GitHub and import it in Vercel.
2. `npx convex deploy` for the production Convex deployment; set the Convex
   env vars above on the **production** deployment.
3. In Vercel, set the three Next.js env vars (production Clerk keys +
   production `NEXT_PUBLIC_CONVEX_URL`).
4. Add the Vercel domain to Clerk's allowed origins / production instance.
5. Point Convex's `N8N_WEBHOOK_URL` and n8n's `CONVEX_HTTP_URL` at the
   production URLs; seed demo data once (above).

## Security & data-minimisation decisions

- **Public data is minimal**: the signed-out list returns tool name +
  category only — no owner name, email, or description.
- **Emails** are stored only so n8n can notify the right person; they are
  never returned by public or admin UI queries. Notification payloads carry
  first name + email + tool name + dates, nothing else.
- **RBAC is server-side**: every Convex mutation/query resolves the Clerk
  identity and checks ownership/role (`convex/lib.ts`); the UI hiding a
  button is never the only protection.
- **Secrets** live only in environment variables / n8n credentials — not in
  code, not in exported workflow JSON, not in this repo.
- **Signed webhooks both ways** with replay window + constant-time compare;
  **idempotent write-backs** so retries cannot double-remind or
  double-record; **retries + error workflow** so failures surface.
- Seed endpoint is secret-guarded and no-ops once data exists.

## What I would change for production

- Real notification channel (transactional email/Slack) with delivery
  tracking, instead of the mock/logged nodes; per-user notification prefs.
- Rate limiting + abuse controls on borrow requests; image uploads for
  tools (Convex file storage) with moderation.
- Availability calendar with overlap checks (currently: status flag +
  active-loan check; overlapping future bookings are allowed).
- Audit log for admin actions; soft-delete instead of hard delete.
- Tests (Convex function tests + Playwright happy paths), CI, and
  observability (Sentry/Datadog) on both the app and n8n executions.
- Move n8n behind HTTPS with its own auth/SSO and a managed database;
  rotate the shared secret on a schedule.
