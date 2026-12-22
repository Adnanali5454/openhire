# Set up OpenHire, step by step

OpenHire is a job board and hiring pipeline in one. It is free and open source. This guide is for people who have not done this before.

## 1. Install three free tools

| Tool | Why you need it | Check it works |
|---|---|---|
| [Git](https://git-scm.com/downloads) | Downloads the code | `git --version` |
| [Node.js](https://nodejs.org) 20 or newer | Runs the app | `node -v` |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | Runs the database | `docker ps` |

Open Docker Desktop once and leave it running. Then open a terminal: **Terminal** on Mac or Linux, **Git Bash** on Windows (it comes with Git).

## 2. Download OpenHire

```bash
git clone https://github.com/Adnanali5454/openhire.git
cd openhire
```

## 3. Start the database and cache

```bash
docker compose up -d postgres redis
```

## 4. Make the settings files

Each part of the app has its own example file. Copy all three:

```bash
cp apps/backend/.env.example apps/backend/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local
```

Open `apps/backend/.env` in a text editor and set these lines:

| Line | What to put |
|---|---|
| `DATABASE_URL` | `postgresql://openhire:openhire_dev_password@localhost:5432/openhire` |
| `REDIS_URL` | `redis://:redis_dev_password@localhost:6379` |
| `JWT_ACCESS_SECRET` | A long random value. Run `openssl rand -hex 32` and copy the result. |
| `JWT_REFRESH_SECRET` | A second, different random value. |

## 5. Start it

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

## 6. Open it

| Page | Address |
|---|---|
| Job board | http://localhost:3000 |
| Admin | http://localhost:3002 |

Demo accounts, all with the password `Password123!`:

- Recruiter: `recruiter1@example.com`
- Job seeker: `seeker1@example.com`

The admin account is `admin@example.com`. Its password is `ADMIN_PASSWORD` from `apps/backend/.env`, or the random one that
`npm run db:seed` printed if you left that empty.

## 7. Your first five minutes

1. Browse the demo jobs at http://localhost:3000/jobs.
2. Sign in as the recruiter and open **Hiring Pipeline**.
3. Move a candidate to the next stage.
4. Sign in as the job seeker in a private window and apply for a job.

## When you are ready for real people

Delete the demo accounts, set new secrets and real https addresses, and turn email on. [SETUP.md](../SETUP.md) lists every setting. The AI features need a local model (about 16 GB of memory) or your own AI key.

## If something goes wrong

| What you see | What to do |
|---|---|
| `Cannot connect to the Docker daemon` | Open Docker Desktop, wait until it is running, then try again. |
| `port is already allocated` | Another app is using port 5432 or 6379. Stop it, or change the left number in `docker-compose.yml` and match it in `apps/backend/.env`. |
| You never get an email code | Set `ENABLE_EMAIL_VERIFICATION=false` in `apps/backend/.env`. |

## Good to know

- There are no automated tests yet.
- The local AI model needs about 16 GB of memory.

The steps up to opening the app were run on a clean copy on 22 December 2026, with a separate test database.

## Stuck?

- Open an [issue](https://github.com/Adnanali5454/openhire/issues) and say which step you were on.
- Want it set up for you? Visit [landingease.com](https://landingease.com).
