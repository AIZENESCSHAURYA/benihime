# Benihime

Benihime (紅姫) is an AI creative platform: a professional production studio with the visual soul of an anime universe. It has five engines: **Kage Studio** (image and manga), **Guider** (story), **KYO** (anime episodes), **Jarvis** (video) and **Character Nexus** (characters).

This repository is a modular monolith:

| Path | What | Stack |
|---|---|---|
| `apps/web` | Web app | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Radix UI, Motion, TanStack Query, Zustand, Zod |
| `apps/api` | API | Python 3.13, FastAPI, SQLAlchemy 2 (async), Alembic, Postgres, Redis, managed with `uv` |
| `docker-compose.yml` | Local Postgres 17 and Redis 7 | Docker |

Models run on a separate GPU host that the browser never reaches. The web app proxies `/api/*` to FastAPI, so the browser stays same-origin and session cookies work without CORS.

The product and design source of truth is the Benihime Master Spec v1.1 (Sakura Noir design system, Parts II and XI).

## Run it locally (Windows, Git Bash)

### 1. Install once

- **Git for Windows** (includes Git Bash)
- **Node.js 22 LTS or newer**: https://nodejs.org
- **pnpm**: in Git Bash run `corepack enable` (if that fails with a permissions error, run Git Bash as Administrator once, or use `npm install -g pnpm`)
- **uv** (Python manager, installs Python 3.13 for you): in PowerShell run
  `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`, then reopen Git Bash
- **Docker Desktop** (for Postgres and Redis): https://www.docker.com/products/docker-desktop

### 2. Get the code

If you already made a local `Benihime` folder with `create-next-app` and `git init`, keep it as a backup (rename it to `Benihime-old`) and clone fresh, so your history matches GitHub:

```bash
cd ~/Projects
git clone https://github.com/AIZENESCSHAURYA/benihime.git
cd benihime
```

### 3. Install dependencies

```bash
pnpm install
cd apps/api && uv sync && cd ../..
```

### 4. Start everything (three Git Bash tabs)

```bash
# Tab 1: Postgres + Redis
docker compose up -d

# Tab 2: create the database tables (first time, and after pulling new migrations)
pnpm db:migrate

# Tab 2: API on http://localhost:8000 (docs at /docs)
pnpm api

# Tab 3: web app on http://localhost:3000
pnpm dev
```

Open http://localhost:3000. You'll land on the sign-in page: choose **Create an account**. Accounts live in your local Postgres. Check the API through the web proxy at http://localhost:3000/api/health/ready, which reports Postgres and Redis status.

Signing in needs the API and Postgres running. The `/design-system` page and the sign-in screens render without them.

## How auth works

- The API owns accounts and sessions: Argon2id password hashes (`pwdlib`), and a random session token in an `httpOnly`, `SameSite=Lax` cookie (`bh_session`, `Secure` outside development). Only the token's SHA-256 is stored, in `user_sessions`, so sign-out and expiry are enforced on the server.
- The browser only talks to the web app. `/api/*` is proxied to FastAPI, so the cookie is first-party.
- `src/proxy.ts` makes an optimistic check (is there a cookie?) to redirect to `/login`. The real check is `getCurrentUser()` in `src/lib/auth.ts`, which asks the API, plus the `CurrentUser` dependency on every protected API route.

### Useful commands

| Command | What it does |
|---|---|
| `pnpm dev` | Web app with hot reload |
| `pnpm build` | Production build of the web app |
| `pnpm lint` / `pnpm typecheck` | ESLint / TypeScript |
| `pnpm api` | FastAPI dev server with reload |
| `pnpm api:test` | API tests |
| `pnpm db:migrate` | Apply database migrations |
| `docker compose down` | Stop Postgres and Redis (data is kept in a volume) |

## Project rules

- **Never invent data.** No made-up prices, usage numbers, metrics, users or creations. Show honest empty states until the API serves real data.
- **Real status only.** Job progress comes from the backend queue; the UI never simulates progress.
- **Design tokens** live in `apps/web/src/app/globals.css` under `@theme`. See `/design-system` in the running app.
- **Crimson is for primary actions only.** Status always has a text label, never colour alone.
- **Add libraries when the feature needs them**, not up front (React Flow with Build, Tiptap with Guider, R3F with Character Nexus, Video.js with KYO/Jarvis, Uppy with uploads).
- Work happens on branches and pull requests into `main`. CI runs lint, type checks, build and tests.
