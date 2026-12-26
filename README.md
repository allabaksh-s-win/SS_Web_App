# School Shaik Web App

Website and core platform for **School Shaik Private Limited** (India head office, serving the
clients globally): web and SaaS services, agentic AI, automation and cloud architecture.
The goal of this site is winning clients and projects.

## Architecture (all free)

| Piece | Service | Cost | Job |
|---|---|---|---|
| Code | GitHub (`SS_Web_App`) | $0 | Source, CI trigger |
| Hosting + API | AWS Amplify Basic (frontend app only — **do not add an Amplify backend**, both free backends are already used by other apps) | $0 | Next.js site, server rendering, `/api/leads`, CDN, HTTPS |
| Backend database | Neon Free (Postgres) | $0 | CRM data: leads, clients, projects |
| Email | Resend Free | $0 | Lead notification emails |
| Spam protection | Cloudflare Turnstile | $0 | Form bot check |
| Chat | WhatsApp click-to-chat | $0 | Client enquiries (+91 83283 17811 by default) |

Stack: Next.js (App Router) + TypeScript + Tailwind CSS. `/admin` is a password-protected CRM (single-admin MVP): dashboard with active
clients/projects and follow-ups due, leads pipeline (search/filter, status/owner/follow-up,
notes/activities, CSV export), convert lead → client (+ optional project, duplicate-safe),
clients with contacts, projects with status pipeline, follow-ups page, and CSV exports for
leads/clients/projects.

Project delivery management: open a project (`/admin/projects/<id>`) for tabs —
**Overview** (progress, totals, edit), **Timeline & Milestones** (add/edit/delete/mark done,
overdue highlighting, progress auto-calculated from milestones, manual % fallback),
**Payments** (advance/milestone/final payments, mark paid, contract total / invoiced / paid /
outstanding / overdue totals), **Contract & SOW** (contract + SOW status
not started/draft/sent/signed, signed/agreed dates, agreed scope, deliverables, payment terms,
https document links), and **Notes**. The projects pipeline shows progress bars, next milestone,
outstanding/overdue payments and contract/SOW chips; the dashboard shows work in progress,
milestones due/overdue, overdue payments and outstanding totals by currency.
Delivery tables/columns (`project_milestones`, `project_payments`, contract/SOW fields on
`projects`) are created automatically server-side on first project query
(`ensureDeliverySchema`, idempotent) — or run `db/migration-project-delivery.sql` manually
in Neon. No extra setup or cost. Multi-user login (e.g. Better Auth) can replace the shared-password
auth later.

**Invoices** (`/admin/invoices`, also linked from each project's Payments tab): record sent
and paid invoices with client/project, amount (AED by default), issued/due/paid dates and
status (draft/sent/paid/overdue/cancelled), upload the invoice file (PDF/PNG/JPG, max 3 MB —
stored privately in Neon as base64, only the signed-in admin can view/download it), search/
filter, mark paid, delete (with confirmation), sent/outstanding/paid/overdue totals by
currency, and CSV export. The `project_invoices` table is created automatically on first
invoices query (`ensureInvoiceSchema`, idempotent; also in `db/schema.sql`).

**Initial projects import:** after deploying, sign in at `/admin` (or use the discreet
**Admin Login** link in the website footer) and click **Import initial projects** on the
dashboard once. It seeds SkoolSy (own product, in progress, 75%), Taqaddum Assessments
(support, 100%), Book Any Boat (delivered), EngineersHive (delivered), AES App
(in progress, 60%) and GBS Content Development (delivered), with their clients.
Financial amounts and payment records are deliberately not in this public codebase —
enter them privately in the admin CRM after importing. It is idempotent — re-clicking skips existing projects and
never overwrites your edits. Manual equivalent: `db/seed-initial-projects.sql`.

Lead flow: form → honeypot + Turnstile check → **email first** (Resend) → save to Neon.
Email-first means a lead is never lost even if the database is unavailable. If neither email
nor database is configured, the API returns a clear 503 instead of silently dropping the lead.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill what you have; site builds/runs with none set
npm run dev                  # http://localhost:3000
npm run build                # production build check
```

## Setup steps (one time, all free)

### 1. Neon (backend)
1. Create a free project at neon.com (choose a region close to India/your clients, e.g. Mumbai or Singapore if offered).
2. Open **SQL Editor**, paste `db/schema.sql`, run it. (Includes project delivery tables;
   existing databases are auto-migrated by the app, see `db/migration-project-delivery.sql`.)
3. Copy the **connection string** — this is your `DATABASE_URL`. Keep it secret.

### 2. Resend (lead emails)
1. Create a free account at resend.com and an API key → `RESEND_API_KEY`.
2. Set `LEAD_NOTIFY_EMAIL` to the inbox that should receive enquiries.
3. For a professional sender, verify your domain in Resend and set
   `LEAD_FROM_EMAIL=School Shaik <leads@yourdomain.com>`. Until then the default Resend
   sender is used (delivers only to your own account email).

### 3. Cloudflare Turnstile (spam protection, optional)
1. Cloudflare dashboard → Turnstile → add site (your domain / Amplify domain).
2. Site key → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, secret key → `TURNSTILE_SECRET_KEY`.

### 4. GitHub
Push this code to https://github.com/allabaksh-s-win/SS_Web_App (`main` = production).

### 5. AWS Amplify (hosting)
1. Amplify Console → **Create new app → Host web app** → connect GitHub repo `SS_Web_App`, branch `main`.
2. Amplify detects Next.js and uses `amplify.yml` in this repo. Keep the **Basic (free) plan**.
   Do **not** add a backend to this app.
3. App settings → **Environment variables**: set everything from `.env.example` that you have
   (`DATABASE_URL`, `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`, `LEAD_FROM_EMAIL`,
   `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`,
   `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SITE_URL`).
   Note: `NEXT_PUBLIC_*` values are baked in at build time — redeploy after changing them.
4. Deploy, then test the Start a Project form end to end (email arrives + row in Neon `leads`).

### 6. Admin CRM (`/admin`)
1. Amplify Console → your app → App settings → **Environment variables** → add:
   - `ADMIN_PASSWORD` — a strong password only you know (10+ characters; use a password manager).
   - `ADMIN_SESSION_SECRET` — a long random string (16+ characters, e.g. 32+ random characters
     from your password manager). Different from the password.
   Tick **Secret** for both. Never put these in GitHub, chat, or screenshots.
2. **Redeploy** the app (env changes need a new deploy to take effect).
3. Open `https://<your-amplify-domain>/admin` (or the **Admin Login** link in the website
   footer), sign in, and click **Import initial projects** once to load the current
   projects/payments. Use the tabs for **Clients**, **Projects**, **Invoices** and
   **Follow-ups**. Convert a won lead
   to a client from its lead page; archive clients/projects by status (inactive / delivered /
   cancelled) instead of deleting.
   Until both variables are set, `/admin` shows a setup message and stays locked.
4. Changing `ADMIN_PASSWORD` changes the login password; changing `ADMIN_SESSION_SECRET`
   signs everyone out. Sessions last 7 days; use **Log out** on shared devices.

### 7. Domain & HTTPS
Launch free on the Amplify subdomain, or add your custom domain in Amplify
(App settings → Domain management) — HTTPS is automatic. A domain itself is the only
possible cost in this stack. After adding it, update `NEXT_PUBLIC_SITE_URL` and redeploy,
then submit the sitemap in Google Search Console.

## Backups
Neon Free restore history is short, so export weekly as your own backup:
`/admin` → **Export CSV** (also on Clients and Projects tabs), or Neon Console → SQL Editor → `SELECT * FROM leads ORDER BY created_at DESC;` → download CSV,
or `psql "$DATABASE_URL" -c "\copy leads TO 'leads.csv' CSV HEADER"`. Store it somewhere private —
never in this public repo.

## Placeholders to replace
- [x] WhatsApp — defaults to +91 83283 17811; set `NEXT_PUBLIC_WHATSAPP_NUMBER` only to override
- [ ] `LEAD_NOTIFY_EMAIL` / business email, and verified sending domain in Resend
- [ ] `NEXT_PUBLIC_SITE_URL` — real domain once connected
- [x] Logo — original School Shaik logo at `public/school-shaik-logo.svg`, used exactly as supplied
      (premium dark redesign, 2026-12-26)
- [ ] Product links and screenshots in `lib/data.ts` (`url: null` + TODO in `/work`)
- [ ] Privacy/Terms pages — drafts marked for legal review (India DPDP + client markets)

## Free-tier limits to remember
- Amplify Basic: 25 apps, 100 GB transfer, 1M CDN requests, 5 vCPU-hours build/compute;
  pauses instead of billing when allowances run out. Keep builds lean.
- Neon Free: 1 GB Postgres/project, 100 CU-hours compute, 5 GB egress; scales to zero and
  wakes on query.
- Resend Free: 3,000 emails/month, 100/day.
- Other AWS services (Route 53, S3, Bedrock) bill separately — do not connect them without
  checking cost first. Keep an AWS billing alert on.

## Next steps
1. Multi-user admin login (e.g. Better Auth) to replace the shared admin password when the team grows.
2. Multilingual / Arabic (RTL) landing pages for global markets.
3. GA4 + Search Console, lead-source tracking.
4. WhatsApp Business API (official platform, consent-based) when lead volume justifies it.
