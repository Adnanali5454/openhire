<p align="center">
  <img src="docs/assets/banner.svg" alt="OpenHire" width="100%" />
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0ea5e9.svg"></a>
  <img alt="Next.js 14" src="https://img.shields.io/badge/Next.js-14-000000?logo=next.js">
  <img alt="Express" src="https://img.shields.io/badge/API-Express%20%2B%20Prisma-2D3748?logo=prisma">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white">
  <img alt="Ollama" src="https://img.shields.io/badge/AI-Ollama%20%2F%20Llama%203.1-000000">
  <img alt="MCP" src="https://img.shields.io/badge/MCP-35%20tools-8b5cf6">
  <img alt="Typecheck" src="https://img.shields.io/badge/typecheck-4%20apps%20clean-22c55e">
</p>

<h3 align="center">A complete hiring marketplace you can self-host: job board, ATS, career coaching and AI, with no per-seat fees.</h3>

<p align="center">
  OpenHire connects four audiences on one platform: job seekers, recruiters, career counselors and platform admins.
  It ships a public job board, a recruiter pipeline, a counseling marketplace with payouts, real-time messaging, an
  admin console and an MCP server, and its AI features run on a local Llama model by default, with optional Claude or
  OpenAI fallback.
</p>

---

## See it in action

<p align="center">
  <img src="docs/assets/hero.png" alt="OpenHire hero" width="100%">
</p>

### Demo video

<p align="center">
  <a href="docs/assets/demo.mp4"><img src="docs/assets/demo.gif" alt="OpenHire demo: the job board, the recruiter pipeline and candidates, and the job seeker dashboard, discovery, applications and resume builder" width="88%"></a>
  <br><sub>Screen recording (48 s). Click for the full-quality MP4. Browses the public job board, then signs in as a recruiter (pipeline, candidates, jobs) and as a job seeker (dashboard, discovery, applications, resume builder).</sub>
</p>

### Animated walkthrough

<p align="center">
  <a href="docs/assets/walkthrough.mp4"><img src="docs/assets/walkthrough.gif" alt="OpenHire animated walkthrough" width="88%"></a>
  <br><sub>Feature walkthrough. Click for the MP4.</sub>
</p>

### Screenshots

<table>
<tr><td width="50%"><a href="docs/assets/01-home.png"><img src="docs/assets/01-home.png" alt="Home"></a><br><b>Home</b><br><sub>Marketing site for candidates and employers.</sub></td><td width="50%"><a href="docs/assets/02-jobs.png"><img src="docs/assets/02-jobs.png" alt="Job board"></a><br><b>Job board</b><br><sub>Search and filter open roles by type, level and salary.</sub></td></tr>
<tr><td width="50%"><a href="docs/assets/03-companies.png"><img src="docs/assets/03-companies.png" alt="Company pages"></a><br><b>Company pages</b><br><sub>Employer profiles with ratings and open roles.</sub></td><td width="50%"><a href="docs/assets/04-seeker-dashboard.png"><img src="docs/assets/04-seeker-dashboard.png" alt="Job seeker dashboard"></a><br><b>Job seeker dashboard</b><br><sub>Applications, interviews, offers and profile strength.</sub></td></tr>
<tr><td width="50%"><a href="docs/assets/05-seeker-discover.png"><img src="docs/assets/05-seeker-discover.png" alt="Job discovery"></a><br><b>Job discovery</b><br><sub>Search roles with AI-assisted matching.</sub></td><td width="50%"><a href="docs/assets/06-seeker-applications.png"><img src="docs/assets/06-seeker-applications.png" alt="Application tracker"></a><br><b>Application tracker</b><br><sub>Every application and its stage in one board.</sub></td></tr>
<tr><td width="50%"><a href="docs/assets/07-seeker-resume.png"><img src="docs/assets/07-seeker-resume.png" alt="AI resume builder"></a><br><b>AI resume builder</b><br><sub>Build, optimize and export an ATS-friendly resume.</sub></td><td width="50%"><a href="docs/assets/08-recruiter-pipeline.png"><img src="docs/assets/08-recruiter-pipeline.png" alt="Hiring pipeline"></a><br><b>Hiring pipeline</b><br><sub>Move candidates across stages from applied to hired.</sub></td></tr>
<tr><td width="50%"><a href="docs/assets/09-recruiter-candidates.png"><img src="docs/assets/09-recruiter-candidates.png" alt="Candidates"></a><br><b>Candidates</b><br><sub>Applicants with match scores and quick actions.</sub></td><td width="50%"><a href="docs/assets/10-recruiter-jobs.png"><img src="docs/assets/10-recruiter-jobs.png" alt="Manage jobs"></a><br><b>Manage jobs</b><br><sub>Publish and track postings, views and applications.</sub></td></tr>
<tr><td width="50%"><a href="docs/assets/11-admin-users.png"><img src="docs/assets/11-admin-users.png" alt="Admin: users"></a><br><b>Admin: users</b><br><sub>Everyone on the platform with role, status and actions.</sub></td><td width="50%"><a href="docs/assets/12-admin-ai.png"><img src="docs/assets/12-admin-ai.png" alt="Admin: AI health"></a><br><b>Admin: AI health</b><br><sub>Which AI provider is answering and which models are installed.</sub></td></tr>
</table>

### How it works

Candidates and employers share one platform: seekers discover and apply, recruiters run requisitions and a pipeline, counselors coach, and AI assists on every side, with an admin app and an MCP server on top.

```mermaid
flowchart LR
  S[Job seeker<br/>profile, resume, discovery] -->|apply| P[(PostgreSQL<br/>Prisma)]
  R[Recruiter<br/>requisitions, jobs, pipeline] --> P
  C[Counselor<br/>sessions, courses] --> P
  P --> AI[AI layer<br/>Ollama, Claude or OpenAI]
  AI -->|match score, resume optimizer, ranking| S
  AI --> R
  P --> M[Messages + notifications<br/>WebSockets]
  P --> A[Admin app<br/>users, audit, revenue, AI health]
  P --> MCP[MCP server<br/>35 tools for agents]
```

<sub>All media above was captured from a local run against seeded dummy data (fake names, `example.com` addresses). No AI model, Redis, SMTP or Stripe is running, so AI features and payments are not exercised (pages that call the AI show their empty states); data comes from the repository's own demo seed.</sub>

## Table of contents

- [See it in action](#see-it-in-action)
- [Why OpenHire](#why-openhire)
- [Features](#features)
- [Architecture](#architecture)
- [Quick start (local)](#quick-start-local)
- [Configuration](#configuration)
- [AI providers](#ai-providers)
- [Roles and permissions](#roles-and-permissions)
- [API reference](#api-reference)
- [MCP server](#mcp-server)
- [Background jobs](#background-jobs)
- [Deploying to production](#deploying-to-production)
- [Security](#security)
- [Project layout](#project-layout)
- [Wireframes](#wireframes)
- [Troubleshooting](#troubleshooting)
- [Known limits](#known-limits)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License and credit](#license-and-credit)

---

## Why OpenHire

| | Hosted job boards and ATS tools | OpenHire |
|---|---|---|
| Pricing | Per seat, per job post, per month | Free and MIT licensed |
| AI | Metered cloud API, data leaves your stack | Local Llama via Ollama by default; cloud only if you allow it |
| Audiences | Usually one (candidates *or* recruiters) | Job seekers, recruiters, counselors and admins in one product |
| Data | Vendor database | Your PostgreSQL, plain Prisma schema (45 models) |
| Automation | Closed APIs | REST API, WebSockets and a 35-tool MCP server for AI agents |

## Features

**For job seekers** (web app, 13 dashboard areas)
- Profile with work history, education and skills; resume builder and uploads; LinkedIn profile import.
- Job discovery with search, saved searches and email job alerts.
- Applications, interviews and offers (accept or decline) tracked in one place.
- AI resume optimizer, cover letter generator, job match score with a breakdown, and interview prep.
- Real-time messaging with recruiters, notifications, profile analytics, courses and counseling bookings.
- TOTP two-factor authentication.

**For recruiters**
- Company pages with team members, job requisitions and job management.
- Candidate pipeline with status changes, AI-ranked candidates, outreach and interview scheduling (with
  Google Calendar connect).
- Hiring analytics: job views, application flow and pipeline health.

**For career counselors**
- Counselor profile, availability, sessions, mentees, courses, assessments, certificates and resources.
- Earnings with Stripe Connect payouts.

**For admins** (separate admin app, 18 sections)
- Users, companies, jobs, applications, interviews, offers and counselors.
- Blog and course content, discount codes, subscriptions and revenue.
- Reports and moderation, audit log, notifications, platform settings and an **AI health** page.

**Platform**
- Subscription tiers per role with Stripe Subscriptions and signed webhooks.
- Socket.IO for chat and live notifications, with email fallback.
- Public marketing site: home, features, pricing, companies, jobs, blog, Open Graph images and a sitemap.

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    W[Web app<br/>Next.js 14 :3000]
    A[Admin app<br/>Next.js 14 :3001]
    M[MCP clients<br/>Claude, Cursor]
  end
  subgraph API["Backend :4000"]
    E[Express + TypeScript<br/>21 route modules]
    S[Socket.IO]
    C[node-cron jobs]
  end
  P[(PostgreSQL 16<br/>Prisma)]
  R[(Redis 7)]
  O[(Ollama<br/>Llama 3.1 8B)]
  CL[(Claude / OpenAI<br/>optional)]
  ST[(Stripe)]
  W --> E
  A --> E
  W <--> S
  M --> MCP[apps/mcp] --> E
  E --> P
  E --> R
  E --> O
  E -. fallback .-> CL
  E <--> ST
  C --> P
```

| Layer | Technology |
|---|---|
| API | Node.js 20, Express, TypeScript, Prisma ORM, Zod validated environment |
| Frontends | Next.js 14 (App Router), Tailwind CSS, shadcn/ui |
| Database | PostgreSQL 16 (Docker, Neon or any managed Postgres) |
| Cache | Redis 7 (Docker or Upstash) |
| AI | Ollama with Llama 3.1 8B; optional Anthropic and OpenAI fallback |
| Auth | JWT access tokens plus rotating httpOnly refresh cookies, Google sign-in, TOTP 2FA |
| Payments | Stripe Subscriptions and Stripe Connect |
| Real time | Socket.IO |
| Files | Multer uploads to local disk (`/uploads`) |

## Quick start (local)

New to this? Follow the [step-by-step guide](docs/STEP_BY_STEP.md). It starts from an empty computer.

**Requirements:** Node.js 20+, Docker with Compose, about 16 GB RAM if you run the local model.

```bash
git clone https://github.com/Adnanali5454/openhire.git
cd openhire
npm install

# 1. infrastructure
docker compose up -d postgres redis ollama
docker exec openhire_ollama ollama pull llama3.1:8b     # about 5 GB, once

# 2. environment
cp apps/backend/.env.example apps/backend/.env          # then edit
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local

# 3. database
npm run db:push
npm run db:seed                            # invented companies, recruiters, seekers and counselors

# 4. run everything
npm run dev        # API :3001, web :3000, admin :3002
```

The seed creates fictional demo accounts (for example `recruiter1@example.com`, `seeker1@example.com`,
`counselor1@example.com`), all with the demo password `Password123!`. It is for local use and refuses to run with `NODE_ENV=production`.

The admin password is `ADMIN_PASSWORD` from `apps/backend/.env`. If you leave that empty, the seed prints a random one once.
On a real server, skip the seed: set `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and the first start creates your admin account.

## Configuration

Every variable is documented in [`.env.example`](.env.example). The important groups:

| Group | Variables | Notes |
|---|---|---|
| Database | `DATABASE_URL` | Any PostgreSQL 14+ |
| Cache | `REDIS_URL` | Optional for local development |
| Auth | `JWT_SECRET`, `JWT_REFRESH_SECRET`, Google OAuth keys | Use long random secrets |
| AI | `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` | See below |
| Payments | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, price ids | Webhooks are signature-verified |
| Email | SMTP settings | Used for verification, alerts and notification fallback |
| Integrations | LinkedIn and Google Calendar OAuth | Optional |

## AI providers

`AI_PROVIDER` picks the engine for every AI feature:

| Value | Behavior |
|---|---|
| `auto` (default) | Ollama first, then Anthropic, then OpenAI, using whichever keys are configured |
| `ollama` | Local only; nothing leaves your server |
| `anthropic` | Claude only (`ANTHROPIC_MODEL`) |
| `openai` | OpenAI only (`OPENAI_MODEL`) |

The admin app's **AI health** page and the `check_ai_health` MCP tool report which provider is answering. AI endpoints:
`/ai/resume/optimize`, `/ai/cover-letter`, `/ai/job-match`, `/ai/interview-prep`, plus AI candidate ranking in the
recruiter pipeline.

## Roles and permissions

| Role | Access |
|---|---|
| `JOB_SEEKER` | Profile, resume, applications, interviews, offers, messages, courses, counseling |
| `RECRUITER` | Company, requisitions, jobs, pipeline, candidates, outreach, interviews, analytics |
| `CAREER_COUNSELOR` | Counselor profile, availability, sessions, mentees, courses, earnings |
| `INTERVIEWER` | Assigned interviews and feedback |
| `ADMIN` | Everything, through the admin app |

## API reference

Base URL `http://localhost:4000/api/v1`. Protected routes need `Authorization: Bearer <access_token>`.

| Module | Main routes |
|---|---|
| Auth | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/verify-email`, `/auth/google`, 2FA |
| Profile | `/profile`, `/profile/work-experience`, `/profile/education`, `/profile/skills` |
| Resume | resume builder and export |
| Jobs | `/jobs` (CRUD and search), `/jobs/:slug`, `/jobs/:id/apply` |
| Applications | `/applications`, `/applications/:id`, `/applications/:id/status` |
| Companies | `/companies`, `/companies/:slug`, `/companies/:id/members` |
| Interviews | `/interviews`, `/interviews/:id`, `/interviews/:id/feedback` |
| Offers | `/offers`, `/offers/:id/accept`, `/offers/:id/decline` |
| Messages | `/messages/conversations`, `/messages/:conversationId` |
| Notifications | `/notifications`, `/notifications/preferences` |
| Saved searches | saved job searches that power alerts |
| Subscriptions | `/subscriptions/plans`, `/subscriptions/subscribe`, `/subscriptions/webhook` |
| AI | `/ai/resume/optimize`, `/ai/cover-letter`, `/ai/job-match`, `/ai/interview-prep` |
| Counseling | `/counseling/counselors`, `/counseling/sessions`, `/counseling/availability` |
| Calendar | `/calendar/connect`, `/calendar/callback`, `/calendar/events` |
| LinkedIn | `/linkedin/connect`, `/linkedin/callback`, `/linkedin/profile`, `/linkedin/import` |
| Analytics | `/analytics/profile-views`, `/analytics/job-views` |
| Search | `/search/jobs`, `/search/companies`, `/search/candidates` |
| Content | `/content/blog`, `/content/courses` |
| Upload | `/upload/resume`, `/upload/avatar`, `/upload/company-logo` |
| Admin | `/admin/users`, `/admin/jobs`, `/admin/companies`, `/admin/reports` |

## MCP server

`apps/mcp` exposes the platform to AI agents over the Model Context Protocol, with 35 tools across jobs,
applications, profiles, AI features, companies, interviews, messaging, analytics, counseling, notifications, calendar,
LinkedIn and admin operations (for example `search_jobs`, `apply_to_job`, `update_application_status`,
`optimize_resume`, `get_job_match_score`, `schedule_interview`, `book_counseling_session`, `admin_get_stats`).

```bash
npm run mcp:build
# then register apps/mcp/dist/index.js with your MCP client; see apps/mcp/mcp-config.example.json
```

Each tool calls the REST API with the token you configure, so an agent can never do more than that user could.

## Background jobs

`apps/backend/src/jobs` runs with `node-cron` inside the API process:

| Schedule | Job |
|---|---|
| Hourly | Expire job posts past their closing date |
| Daily 08:00 | Interview reminders for the next day (candidates and interviewers) |
| Daily 00:00 UTC | Clean up expired one-time codes and stale data |
| Daily 08:30 | Email job alerts from saved searches |

## Deploying to production

Three supported paths:

1. **Single VPS (Ubuntu 22.04).** `sudo ./deploy/setup-vps.sh` installs Node, Docker, Nginx, Certbot and PM2.
   Use [`deploy/nginx.conf`](deploy/nginx.conf) for the web, admin and API hosts, then:

   ```bash
   npm ci && npm run build
   npm run db:migrate:prod --workspace=apps/backend
   docker compose up -d postgres redis ollama
   pm2 start apps/backend/dist/index.js --name openhire-api
   pm2 start npm --name openhire-web   -- run start --prefix apps/web
   pm2 start npm --name openhire-admin -- run start --prefix apps/admin -- -p 3001
   pm2 save && pm2 startup
   ```

2. **Containers.** `Dockerfile.web`, `Dockerfile.admin` and `apps/backend/Dockerfile`, plus `docker-compose.yml`.
3. **Platform as a service.** `apps/backend/railway.toml` and the two `vercel.json` files; see
   [RAILWAY_SETUP.md](RAILWAY_SETUP.md) and [SETUP.md](SETUP.md).

The local model needs about 16 GB RAM. On smaller machines set `AI_PROVIDER=anthropic` or `openai`.

## Security

- Short-lived JWT access tokens with rotating httpOnly refresh cookies; optional TOTP 2FA.
- Role-based access control on every route (five roles).
- Per-route rate limits for auth, uploads and general API traffic; Helmet security headers.
- Zod-validated environment: the API refuses to boot with a missing or malformed secret.
- Stripe webhook signatures verified; Prisma parameterizes every query.
- Report vulnerabilities privately, see [SECURITY.md](SECURITY.md).

## Project layout

```
openhire/
├── apps/
│   ├── backend/     Express API: routes, controllers, services, sockets, cron jobs, Prisma schema and seed
│   ├── web/         Next.js public site + job seeker, recruiter and counselor portals
│   ├── admin/       Next.js admin console
│   └── mcp/         Model Context Protocol server (35 tools)
├── deploy/          setup-vps.sh, nginx.conf
├── docs/wireframes/ clickable HTML wireframes for each portal
├── docker-compose.yml
└── .env.example
```

## Wireframes

Open the HTML files in [`docs/wireframes`](docs/wireframes) in a browser for the original product wireframes: the job
seeker portal, the recruiter portal, the career guidance portal and the platform admin.

## Troubleshooting

| Symptom | Fix |
|---|---|
| AI calls time out | Raise `OLLAMA_TIMEOUT`, check free memory (`free -h`), or switch `AI_PROVIDER` to a cloud model |
| Ollama has no model | `docker exec openhire_ollama ollama pull llama3.1:8b` |
| Database refused | `docker compose ps postgres` should be healthy; check `DATABASE_URL` |
| Redis errors | `docker exec openhire_redis redis-cli ping` should answer `PONG` |
| API will not start | The env validator prints the exact missing variable |

## Known limits

Being upfront saves you time:

- **No automated test suites yet.** Today the apps are verified by strict type checks. Tests for the API and portals are on the roadmap.
- **The local AI model needs about 16 GB of RAM.** On smaller machines set `AI_PROVIDER=anthropic` or `openai`.
- **Not built yet:** S3-compatible storage for uploads, structured resume parsing with semantic candidate search, and multi-tenant mode for staffing agencies.
- **Needs Node.js 20+ and Docker with Compose.**

Found a gap? [Open an issue](https://github.com/Adnanali5454/openhire/issues).

## Roadmap

- Automated test suites for the API and the portals (today the apps are verified by strict type checks).
- S3-compatible storage for uploads.
- Structured resume parsing and semantic candidate search with embeddings.
- Multi-tenant mode for staffing agencies.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md); use invented people and
`example.com` addresses in any fixture or screenshot.

## License and credit

Released under the [MIT License](LICENSE).

**Copyright © 2026 Syed Ali Adnan.** You are free to use, modify and distribute this project, including commercially. The MIT
License requires that the copyright notice and license text stay with every copy or substantial portion. If you build on
OpenHire, please credit **Syed Ali Adnan** with a link to [github.com/Adnanali5454](https://github.com/Adnanali5454) in your README or about page.
