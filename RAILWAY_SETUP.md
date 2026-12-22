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
> Instead, `next.config.js` uses `BACKEND_URL` to rewrite `/api/v1/*` → `BACKEND_URL/api/v1/*`.
> Next.js writes these rewrites into the build, so set `BACKEND_URL` before the first deploy and
> redeploy (rebuild) the service whenever it changes.

---

### `admin` service

| Variable | Value |
|---|---|
| `BACKEND_URL` | Same backend Railway service URL as above |
| `PORT` | Set automatically by Railway |

> Same proxy pattern as the web service — set `BACKEND_URL` before building.

---

## First Deployment Checklist

1. Deploy `backend` first — get its Railway URL
2. Set `BACKEND_URL` in `web` and `admin` services to the backend URL
3. Set `NEXT_PUBLIC_ADMIN_URL` in `web` to the admin service URL
4. Set `CORS_ORIGIN=*` in `backend` (or specific domains once custom domain is set)
5. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend` before its first start (see below)
6. Test login for each role: JOB_SEEKER, RECRUITER, CAREER_COUNSELOR, ADMIN

## The first admin account

On start, the backend creates the subscription plans. If no admin exists yet, it also creates one from these variables:

| Variable | Value |
|---|---|
| `ADMIN_EMAIL` | The address the admin signs in with |
| `ADMIN_PASSWORD` | At least 12 characters. The example values from this repository are refused. |

Remove `ADMIN_PASSWORD` again after the first start; it is not used once an admin exists. Everyone else signs up on the
web service.

> `npm run db:seed` creates demo accounts that share a published password. It is for local use and refuses to run with
> `NODE_ENV=production`. If you ran an earlier version that created `admin@example.com` for you, change that password now,
> and delete the demo accounts.
>
> Admin logs in at the **admin service URL** directly.
> All other roles log in at the **web service URL** (`/sign-in`).
