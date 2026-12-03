import pg from "pg";
import {config} from "./config.js";

export const pool = new pg.Pool({connectionString: config.databaseUrl, max: 5});

const statements = [
  `CREATE TABLE IF NOT EXISTS mcp_clients (
    client_id text PRIMARY KEY,
    name text NOT NULL DEFAULT '',
    info jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS mcp_grants (
    id uuid PRIMARY KEY,
    client_id text NOT NULL REFERENCES mcp_clients (client_id) ON DELETE CASCADE,
    scopes text[] NOT NULL,
    resource text NOT NULL DEFAULT '',
    epoch text NOT NULL,
    access_hash text NOT NULL UNIQUE,
    access_expires_at timestamptz NOT NULL,
    refresh_hash text NOT NULL UNIQUE,
    refresh_expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    last_used_at timestamptz,
    revoked_at timestamptz
  )`,
  `CREATE TABLE IF NOT EXISTS mcp_tickets (
    key text PRIMARY KEY,
    kind text NOT NULL,
    body jsonb NOT NULL,
    expires_at timestamptz NOT NULL
  )`,
];

export async function ensureTables() {
  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock(641239)");
    for (const statement of statements) await client.query(statement);
  } finally {
    await client.query("SELECT pg_advisory_unlock(641239)").catch(() => undefined);
    client.release();
  }
}

export type TicketKind = "request" | "code" | "upload" | "upload-status";

export async function putTicket(kind: TicketKind, key: string, body: unknown, ttlSeconds: number) {
  await pool.query("DELETE FROM mcp_tickets WHERE expires_at < now()");
  await pool.query(
    `INSERT INTO mcp_tickets (key, kind, body, expires_at) VALUES ($1, $2, $3::jsonb, now() + make_interval(secs => $4))
     ON CONFLICT (key) DO UPDATE SET body = EXCLUDED.body, expires_at = EXCLUDED.expires_at`,
    [`${kind}:${key}`, kind, JSON.stringify(body), ttlSeconds],
  );
}

export async function readTicket<T>(kind: TicketKind, key: string): Promise<T | null> {
  const result = await pool.query<{body: T}>(
    "SELECT body FROM mcp_tickets WHERE key = $1 AND expires_at > now()",
    [`${kind}:${key}`],
  );
  return result.rows[0]?.body ?? null;
}

export async function takeTicket<T>(kind: TicketKind, key: string): Promise<T | null> {
  const result = await pool.query<{body: T}>(
    "DELETE FROM mcp_tickets WHERE key = $1 AND expires_at > now() RETURNING body",
    [`${kind}:${key}`],
  );
  return result.rows[0]?.body ?? null;
}
