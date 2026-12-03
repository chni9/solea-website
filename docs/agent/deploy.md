# docs/agent/deploy.md — Coolify / Docker

> Read before changing the Dockerfile, env vars, or production host.
> Transverse rules: `/AGENTS.md`. Architecture notes: `docs/agent/decisions.md`.

## Target

- Host: Coolify server **boldys main** (`51.210.13.100`)
- Project: **Solea**, application `solea-website:main`, branch `main`
- A push to `main` triggers the deployment through the GitHub webhook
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

Mount a Coolify volume on `/app/data/media`. Photos uploaded in `/admin` live there, outside the image. Without it, every redeploy starts a fresh container and the photo files are lost while their rows stay in Postgres: `/media/<id>` then answers 404 and the site shows broken images. This happened on 2026-12-01. Check `list_storages` before any deploy.

## Coolify checklist

1. DNS A record: `solea.boldys.ai` → `51.210.13.100`
2. Create a PostgreSQL resource in the Solea project
3. Create the application from the Git repo, Dockerfile build pack, FQDN `https://solea.boldys.ai`, port `3000`
4. Set the env vars above; wire `DATABASE_URL` to the database
5. Add the persistent storage mount to `/app/data/media`
6. Deploy, then check `/`, `/programme`, one pole page, `/en`, and `/admin`

## MCP service (Assistant IA)

A second Coolify application in the same project, from the same repository and branch: `solea-mcp` (`ioiso7kpx30wng7haykyig9h`), created on 2026-12-03 through the `yassine-perso` GitHub App, like the site.

- Build pack **Dockerfile**, Dockerfile location `/Dockerfile.mcp`, base directory `/`, exposed port `8001`
- Domain `https://mcp.solea.boldys.ai`, port 8001. Coolify adds a `www.` twin and an `sslip.io` address on creation: remove both, the `www.` host has no DNS and can block the certificate
- DNS A record `mcp.solea.boldys.ai` → `51.210.13.100` (OVH zone `boldys.ai`)
- A push to `main` rebuilds both applications

| Var | App | Notes |
|---|---|---|
| `MCP_API_SECRET` | both | Same value in the site and the MCP service, 64 random hex characters |
| `MCP_PUBLIC_URL` | both | `https://mcp.solea.boldys.ai`. The site shows it on `/admin/assistant` |
| `DATABASE_URL` | MCP | Same database as the site. The service creates its `mcp_*` tables |
| `SOLEA_SITE_URL` | MCP | `https://solea.boldys.ai` |

Without `MCP_API_SECRET`, the site's `/api/admin/*` answers 503 and `/admin/assistant` says the access is off.

Checks after a deploy:

```bash
curl -s https://mcp.solea.boldys.ai/sante
curl -s https://mcp.solea.boldys.ai/.well-known/oauth-authorization-server
curl -si -X POST https://mcp.solea.boldys.ai/mcp -H 'content-type: application/json' -d '{}' | grep -i www-authenticate
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" -H "Accept: text/html" https://mcp.solea.boldys.ai/mcp
```

The issuer must read `https://mcp.solea.boldys.ai`, without a trailing slash.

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
