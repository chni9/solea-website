# docs/agent/deploy.md — Coolify / Docker

> Read before changing the Dockerfile, env vars, or production host.
> Transverse rules: `/AGENTS.md`. Architecture notes: `docs/agent/decisions.md`.

## Target

- Host: Coolify on **syskern vps** (`51.195.90.157`)
- Project: **Perso Yassine**
- Temporary public URL: `https://solea.boldys.ai`
- Git: `chni9/solea-website`, build pack **Dockerfile**, port **3000**
- Stack: Next.js `output: "standalone"` → `node server.js`

## Image

- [`Dockerfile`](../../Dockerfile): multi-stage Node 22 Alpine (`deps` → `builder` → `runner`)
- [`.dockerignore`](../../.dockerignore): keeps `mockup/`, `docs/`, `data/`, and env files out of the build context
- Build does not need `DATABASE_URL`. Schema and seed run at runtime via `ensureReady`

## Environment

| Var | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Internal Coolify Postgres URL on the Docker network |
| `AUTH_SECRET` | yes | Session signing for `/admin` |
| `ADMIN_PASSWORD` | first boot | Hashes into `settings` when the DB is empty |
| `MEDIA_DIR` | yes in prod | `/app/data/media` (matches the Dockerfile default) |
| `HOSTNAME` | set in image | `0.0.0.0` so Traefik can reach the process |
| `PORT` | set in image | `3000` |

## Persistent storage

Mount a Coolify volume on `/app/data/media`. Photos uploaded in `/admin` live there, outside the image. Redeploys must not wipe that path.

## Coolify checklist

1. DNS A record: `solea.boldys.ai` → `51.195.90.157`
2. Create a PostgreSQL resource in Perso Yassine on syskern
3. Create the application from the Git repo, Dockerfile build pack, FQDN `https://solea.boldys.ai`, port `3000`
4. Set the env vars above; wire `DATABASE_URL` to the database
5. Add the persistent storage mount to `/app/data/media`
6. Deploy, then check `/`, `/programme`, one pole page, `/en`, and `/admin`

## Local image smoke test

```bash
docker build -t solea-website .
docker run --rm -p 3000:3000 \
  -e DATABASE_URL=... \
  -e AUTH_SECRET=... \
  -e ADMIN_PASSWORD=... \
  -e MEDIA_DIR=/app/data/media \
  -v solea-media:/app/data/media \
  solea-website
```
