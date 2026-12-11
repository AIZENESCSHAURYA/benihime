# Deploying Benihime

| Piece | Where | Address |
|---|---|---|
| Web app (`apps/web`) | Vercel | `benihime.co.in`, `www.benihime.co.in` |
| API, Postgres, Redis, Caddy (`deploy/docker-compose.prod.yml`) | Hostinger KVM VPS (Ubuntu 24.04) | `api.benihime.co.in` |
| GPU workers (`apps/worker`) | Separate GPU host | Private tunnel to the VPS (Tailscale) |

The browser only ever talks to `benihime.co.in`. Vercel forwards `/api/*` to `https://api.benihime.co.in`, so session cookies stay first-party.

## 1. DNS (Hostinger hPanel → Domains → benihime.co.in → DNS / Nameservers)

| Type | Name | Value | Why |
|---|---|---|---|
| A | `api` | the VPS IPv4 address | API |
| A | `@` | the value Vercel shows when you add the domain | Web app |
| CNAME | `www` | the value Vercel shows when you add the domain | Web app |

Add `benihime.co.in` and `www.benihime.co.in` in Vercel first (Project → Settings → Domains). Vercel lists the exact records to create, and they can be specific to your project, so copy them from there rather than from a guide. Remove any old `A @` or `CNAME www` records left over from Hostinger's default parking page.

## 2. Vercel project settings

- **Settings → Build and Deployment → Root Directory:** `apps/web`. The framework is detected as Next.js.
- **Settings → Environment Variables:** `BENIHIME_API_ORIGIN` = `https://api.benihime.co.in` (for Production and Preview).
- After the first deploy, open a Kage job and check that progress moves live. Vercel forwards `/api/*` as an external rewrite, and live progress uses Server-Sent Events through it. If progress only jumps at the end, tell Claude: the fallback is to connect the browser's event stream straight to `api.benihime.co.in`.

## 3. VPS, first time (about 15 minutes)

SSH in from Git Bash: `ssh root@<VPS-IP>`. Then:

```bash
# Updates, firewall (SSH + HTTPS only), Docker
apt update && apt -y upgrade
ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443/tcp && ufw allow 443/udp && ufw --force enable
curl -fsSL https://get.docker.com | sh

# Code
git clone https://github.com/AIZENESCSHAURYA/benihime.git /opt/benihime
cd /opt/benihime/deploy

# Secrets
cp .env.production.example .env
for k in POSTGRES_PASSWORD REDIS_PASSWORD BENIHIME_WORKER_TOKEN; do
  sed -i "s/^$k=.*/$k=$(openssl rand -hex 24)/" .env
done
nano .env   # set ACME_EMAIL to your email

# Start (Caddy gets the HTTPS certificate automatically once DNS points here)
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml ps
curl https://api.benihime.co.in/health   # {"status":"ok"}
```

Never share the `.env` file or the root password. Use an SSH key instead of the password if you can (hPanel → VPS → SSH keys).

> Docker publishes ports past `ufw`. That's why the compose file binds the API (8000) and Redis (6379) to `127.0.0.1` by default: only Caddy's 80/443 are public.

## 4. Updating

```bash
cd /opt/benihime && git pull && cd deploy
docker compose -f docker-compose.prod.yml up -d --build
```

Database migrations run automatically when the API container starts.

## 5. Backups

The `backup` service writes a `pg_dump` every night into the `pgbackups` volume. To list them, and to copy the newest one off the server:

```bash
docker compose -f docker-compose.prod.yml exec backup ls -lh /backups
docker compose -f docker-compose.prod.yml cp backup:/backups/benihime-YYYY-MM-DD.dump ./
```

Delete old dumps from time to time; they aren't pruned automatically yet. Also keep a copy off the VPS (for example in R2), because a backup on the same disk doesn't survive losing the server.

## 6. Connecting a GPU worker (when a model is ready)

1. Install [Tailscale](https://tailscale.com) on the VPS and on the GPU host, signed in to the same account.
2. On the VPS, set `PRIVATE_BIND_IP` in `deploy/.env` to the VPS's Tailscale IP (`tailscale ip -4`, a `100.x.y.z` address), then run `docker compose -f docker-compose.prod.yml up -d`.
3. On the GPU host, in `apps/worker/.env`:
   - `BENIHIME_API_URL=http://<VPS-tailscale-IP>:8000`
   - `BENIHIME_REDIS_URL=redis://:<REDIS_PASSWORD>@<VPS-tailscale-IP>:6379/0`
   - `BENIHIME_WORKER_TOKEN=<same as the VPS>`
4. Run `uv run --env-file .env python -m benihime_worker kage`.

`/internal/*` (the worker API) returns 404 on the public domain. Workers reach it only over Tailscale.
