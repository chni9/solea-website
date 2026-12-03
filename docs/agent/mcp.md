# docs/agent/mcp.md — Assistant IA (MCP)

> Read before changing `mcp/`, `lib/admin/api.ts`, `lib/admin/operations.ts`, or an admin field schema.
> Transverse rules: `/AGENTS.md`. Deploy: `deploy.md`. Why: `decisions.md`, 2026-12-02.

## Shape

```
Claude ──OAuth + /mcp──> mcp.solea.boldys.ai (mcp/, Express)
                            └─ each tool ──signed token──> solea.boldys.ai/api/admin/* ──> lib/admin/operations.ts
/admin forms (server actions) ─────────────────────────────────────────────────────────┘
```

- `lib/admin/operations.ts` holds every gesture. Server actions and the API only parse input and map the result.
- `lib/admin/api.ts` is a route table. Positions and day numbers are 1-based in the API, 0-based in operations.
- `mcp/src/tools.ts` is a thin layer: one tool per gesture, JSON in one text block, API errors returned as is.
- Section tools are generated from the field schemas in `lib/admin/schema.ts` (`mcp/src/fields.ts`). A new field in a schema reaches the form and the tool together.

## Rules

- Never read or write `documents`, `photos`, `messages` or `settings` from `mcp/`. Add an operation and an API route instead.
- Every read-modify-write of the content goes through `withDocuments` in `operations.ts`. Claude sends parallel tool calls, and two writes outside it overwrite each other. The queue lives in the process, so the site runs as one container.
- Only clients whose redirect URIs are on `claude.ai`, `claude.com` or loopback can register (`config.redirectHosts`). Add a host there to allow another assistant.
- Partial updates: top-level fields and nested objects merge, lists replace. `null` on a photo field removes the photo. Slugs and photos are set in `fr` only, for both languages. Inputs are strict: an unknown field is an error, not a silent no-op.
- The API refuses any token whose epoch differs from the current password epoch. The service then revokes the grant.
- No tool for the password. Destructive tools carry `destructiveHint` and ask for confirmation in their description.
- Keep the issuer without a trailing slash. `main.ts` mounts the SDK handlers itself for that reason.
- `downloadImage` checks every resolved address inside the connection lookup. Do not replace it with `fetch`.

## Add a gesture

1. Write the operation in `lib/admin/operations.ts`, returning `Outcome`.
2. Call it from the server action, then add a route to the table in `lib/admin/api.ts`.
3. Add the tool in `mcp/src/tools.ts`. Mention it in `instructions` in `mcp/src/main.ts` if the model needs to know when to use it.

## Test locally

Both apps need the same `MCP_API_SECRET`. Use a throwaway database:

```bash
createdb solea_mcp_test
npm run build && DATABASE_URL=postgresql:///solea_mcp_test?host=/tmp MCP_API_SECRET=... MCP_PUBLIC_URL=http://localhost:8001 ADMIN_PASSWORD=... AUTH_SECRET=... npx next start -p 3100
cd mcp && npm run build && DATABASE_URL=postgresql:///solea_mcp_test?host=/tmp MCP_API_SECRET=... SOLEA_SITE_URL=http://localhost:3100 node dist/mcp/src/main.js
```

Then run the OAuth flow by hand or with a script: register, `/authorize` with PKCE, the `/connexion` form, `/token`, then `tools/call` on `/mcp`. Check `/sante`, the metadata at `/.well-known/oauth-authorization-server`, and that `GET /mcp` from a browser redirects to `/admin/assistant`.
