# OpenHire — Railway Deployment Guide

## Services Overview

| Service    | Dockerfile       | Description                          |
|------------|-----------------|--------------------------------------|
| `web`      | `Dockerfile.web` | Job seeker + recruiter + counselor   |
| `admin`    | `Dockerfile.admin` | Admin panel (separate service)     |
| `backend`  | `apps/backend/Dockerfile` | Express API               |

---

## Required Environment Variables

### `backend` service

| Variable | Value |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Railway Postgres plugin) |
| `REDIS_URL` | Redis connection string (Railway Redis plugin) |
| `JWT_ACCESS_SECRET` | Strong random string (64+ chars) |
| `JWT_REFRESH_SECRET` | Strong random string (64+ chars) |
| `JWT_ACCESS_EXPIRES_IN` | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | `7d` |
| `NODE_ENV` | `production` |
| `PORT` | Set automatically by Railway |
| `CORS_ORIGIN` | `*` (or comma-separated: `https://example.com,https://admin.example.com`) |
| `FRONTEND_URL` | `https://example.com` |
| `ADMIN_URL` | `https://admin.example.com` (your admin service URL) |
| `ENABLE_EMAIL_VERIFICATION` | `false` (set to `true` once SMTP is configured) |
| `SMTP_HOST` | Your SMTP provider host |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |
| `MAIL_FROM_EMAIL` | `noreply@example.com` |
| `STRIPE_SECRET_KEY` | Your Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Your Stripe webhook secret |

---

### `web` service

| Variable | Value |
|---|---|
| `BACKEND_URL` | Your backend Railway service URL, e.g. `https://openhire-backend.up.railway.app` |
| `NEXT_PUBLIC_ADMIN_URL` | Your admin Railway service URL, e.g. `https://openhire-admin.up.railway.app` |
| `NEXT_PUBLIC_GA_ID` | (Optional) Google Analytics 4 Measurement ID, e.g. `G-XXXXXXXXXX`. Enables site analytics. Leave unset to disable. |
| `PORT` | Set automatically by Railway |

> **Analytics:** `NEXT_PUBLIC_GA_ID` is consumed at build time (it's a `Dockerfile.web` build ARG)
> and at runtime by the root layout. Set it before building to bake GA4 into the bundle. When
> absent, no tracking script is loaded.

### Social login (`backend` service)

| Variable | Value |
|---|---|
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials. Authorized redirect URI: `{API_BASE_URL}/api/v1/auth/google/callback` |
| `GOOGLE_OAUTH_CALLBACK` | `https://<backend-domain>/api/v1/auth/google/callback` |
| `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` | LinkedIn "Sign In with LinkedIn using OpenID Connect" credentials |
| `LINKEDIN_OAUTH_CALLBACK` | `https://<backend-domain>/api/v1/linkedin/callback` (note: **not** under `/auth/`) |

> The "Continue with Google / LinkedIn" buttons on `/sign-in` and `/sign-up` are **hidden until
> these credentials are set** — the frontend calls `GET /api/v1/auth/providers` and only renders a
> button when its provider reports `true`. After setting the credentials, the buttons appear
> automatically. Both flows hand the browser a one-time code that is exchanged for JWTs server-side.

> **How it works:** The web service never bakes `NEXT_PUBLIC_API_URL` into the bundle.
> Instead, `next.config.js` uses `BACKEND_URL` at *runtime* to rewrite `/api/v1/*` →
> `BACKEND_URL/api/v1/*`. This means you can change the backend URL without rebuilding.

---

### `admin` service

| Variable | Value |
|---|---|
| `BACKEND_URL` | Same backend Railway service URL as above |
| `PORT` | Set automatically by Railway |

> Same proxy pattern as the web service — `BACKEND_URL` is used at runtime only.

---

## First Deployment Checklist

1. Deploy `backend` first — get its Railway URL
2. Set `BACKEND_URL` in `web` and `admin` services to the backend URL
3. Set `NEXT_PUBLIC_ADMIN_URL` in `web` to the admin service URL
4. Set `CORS_ORIGIN=*` in `backend` (or specific domains once custom domain is set)
5. Run DB seed once manually: `railway run --service=backend npm run db:seed`
6. Test login for each role: JOB_SEEKER, RECRUITER, CAREER_COUNSELOR, ADMIN

## Seeded Test Credentials

After running `npm run db:seed` (requires `ADMIN_PASSWORD` env var), the following accounts are created:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | value of `ADMIN_PASSWORD` env var (required — no default) |
| Recruiter | `recruiter@example.com` | `Password123!` |
| Job Seeker | `seeker@example.com` | `Password123!` |
| Counselor | `counselor@example.com` | `Password123!` |

> **Important:** Set `ADMIN_PASSWORD` in the backend Railway env before seeding.
> Example: `ADMIN_PASSWORD=YourSecurePassword123!`
>
> Admin logs in at the **admin service URL** directly.
> All other roles log in at the **web service URL** (`/sign-in`).
