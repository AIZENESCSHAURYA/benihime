# Free hosting (no VPS)

Everything runs on free plans until a VPS is worth paying for. Moving to the VPS later (see `README.md` in this folder) only changes settings, not code.

| Piece | Service | Free-plan catch |
|---|---|---|
| Web app | Vercel | None that matters for now |
| API | Render (free web service, Singapore) | Sleeps after ~15 min idle; the next request takes about a minute to wake it |
| Postgres | Neon (free) | Small storage cap; plenty for now |
| Redis (job queue) | Upstash (free) | Daily command limit. Fine with no GPU worker running |

## 1. Neon (database)

1. Sign up at https://neon.tech with GitHub.
2. Create a project named `benihime`, region **AWS Asia Pacific (Singapore)**, Postgres 17.
3. Copy the **connection string** (starts with `postgresql://`, ends with `?sslmode=require`). Keep it secret.

## 2. Upstash (Redis)

1. Sign up at https://upstash.com with GitHub.
2. Create a Redis database named `benihime`, region **ap-southeast-1 (Singapore)**, TLS on.
3. Copy the **`rediss://` URL** (the one with the password in it). Keep it secret.

## 3. Render (API)

1. Sign up at https://render.com with GitHub.
2. **New → Blueprint**, pick the `benihime` repo. Render reads `render.yaml` from the repo.
3. When asked, paste the Neon string into `BENIHIME_DATABASE_URL` and the Upstash URL into `BENIHIME_REDIS_URL`. `BENIHIME_WORKER_TOKEN` is generated for you.
4. Deploy. It's ready when `https://benihime-api.onrender.com/health` shows `{"status":"ok"}` (the exact URL is on the service page). Database tables are created automatically on start.

## 4. Vercel (web)

1. Project → Settings → Build and Deployment → **Root Directory** = `apps/web`.
2. Settings → Environment Variables → `BENIHIME_API_ORIGIN` = your Render URL, e.g. `https://benihime-api.onrender.com` (Production and Preview).
3. Settings → Domains → add `benihime.co.in` and `www.benihime.co.in`, then create the DNS records Vercel lists in Hostinger hPanel (Domains → benihime.co.in → DNS). Remove Hostinger's old parking records for `@` and `www`.
4. Redeploy (Deployments → ⋯ → Redeploy).

## Notes

- **Secrets go only into those dashboards.** Never into the repo or chat.
- The worker API (`/internal/*`) is publicly reachable on Render but requires `BENIHIME_WORKER_TOKEN`. On the VPS it's also hidden behind Caddy.
- Optional: give the API a nicer address by adding `api.benihime.co.in` as a custom domain in Render, creating the CNAME it shows in hPanel, and updating `BENIHIME_API_ORIGIN`.
