# OpenHire — Local Setup Guide

## Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis (optional — falls back gracefully if unavailable)
- Git

## Step 1 — Clone & Install
```bash
git clone <your-repo>
cd OpenHire
npm install
```

## Step 2 — Backend Environment
```bash
cp apps/backend/.env.example apps/backend/.env
```
Edit `apps/backend/.env` and fill in:

### Required (app won't start without these):
- `DATABASE_URL` — your PostgreSQL connection string
- `JWT_ACCESS_SECRET` — any random 32+ character string
- `JWT_REFRESH_SECRET` — a **different** random 32+ character string
- `API_BASE_URL` — base URL of your backend (e.g. `http://localhost:3001`)
- `CLIENT_BASE_URL` — base URL of your frontend (e.g. `http://localhost:3000`)

### Optional — Google OAuth (for "Sign in with Google"):
1. Go to https://console.cloud.google.com
2. Create project → **APIs & Services** → **Credentials** → **Create OAuth 2.0 Client ID**
3. Type: **Web application**
4. Authorized redirect URI: `http://localhost:3001/api/v1/auth/google/callback`
5. Copy credentials:
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   GOOGLE_OAUTH_CALLBACK=http://localhost:3001/api/v1/auth/google/callback
   ```

### Optional — LinkedIn OAuth (for "Sign in with LinkedIn"):
1. Go to https://www.linkedin.com/developers/apps → **Create App**
2. **Products** tab → request **"Sign In with LinkedIn using OpenID Connect"** (instant)
3. **Auth** tab → add redirect URL: `http://localhost:3001/api/v1/linkedin/callback`
4. Copy credentials:
   ```
   LINKEDIN_CLIENT_ID=...
   LINKEDIN_CLIENT_SECRET=...
   LINKEDIN_OAUTH_CALLBACK=http://localhost:3001/api/v1/linkedin/callback
   ```

> **Note**: When OAuth credentials are not set, the social login buttons are automatically hidden from the UI. Email/password always works.

### Optional — Email (for verification emails):
Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`.
Leave blank in development — email sending will silently fail.
Set `ENABLE_EMAIL_VERIFICATION=false` (the default) to skip OTP entirely.

## Step 3 — Frontend Environment
```bash
cp apps/web/.env.example apps/web/.env.local
```
The defaults work for local development. `NEXT_PUBLIC_API_URL` must point to your backend **without** a `/api/v1` suffix — the app appends it automatically.

## Step 4 — Database
```bash
cd apps/backend
npx prisma migrate dev --name init
npm run db:seed
```
> **Note**: `db:seed` creates demo companies and demo accounts, so use it on your own machine only. It refuses to run with `NODE_ENV=production`.
> The server creates the subscription plans by itself on first start. It also creates the first admin when `ADMIN_EMAIL` and
> `ADMIN_PASSWORD` are set in `apps/backend/.env` and no admin exists yet. Admins cannot be created through public sign-up.

## Step 5 — Run
```bash
# Terminal 1 — Backend (http://localhost:3001)
cd apps/backend && npm run dev

# Terminal 2 — Frontend (http://localhost:3000)
cd apps/web && npm run dev

# Terminal 3 — Admin (http://localhost:3002)  [optional]
cd apps/admin && npm run dev
```

## Common Issues

**Registration fails with "Registration failed"?**
→ Check backend logs. If it says "termsAccepted", pull latest code.
→ If it says "No free subscription plan", run: `cd apps/backend && npm run db:seed`

**"Sign in with Google/LinkedIn" not appearing?**
→ The buttons only appear when `GOOGLE_CLIENT_ID`/`LINKEDIN_CLIENT_ID` are set in backend env.
→ This is by design — no broken buttons when OAuth isn't configured.

**Redirected to sign-in with `?error=google_not_configured`?**
→ Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `apps/backend/.env`.

**Email verification code never arrives?**
→ Set `ENABLE_EMAIL_VERIFICATION=false` in `apps/backend/.env` for local dev.

**Socket connection errors in browser console?**
→ Make sure backend is running on port 3001 (check `PORT` in `apps/backend/.env`).

**TypeScript build errors?**
→ Run `cd apps/backend && npx prisma generate` first, then `npm run build`.

## Production (Railway)
Set all the same env vars in Railway. Key differences:
- `API_BASE_URL` = your Railway backend URL (e.g. `https://openhire-backend.railway.app`)
- `CLIENT_BASE_URL` = your frontend URL (e.g. `https://example.com`)
- `NEXT_PUBLIC_API_URL` = your Railway backend URL (set on the web service)
- OAuth callback URLs must match what you registered in Google/LinkedIn consoles
- `ENABLE_EMAIL_VERIFICATION=true` only if SMTP is configured
- `CORS_ORIGIN=*` or your frontend domain
