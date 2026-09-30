import path from "path";
import {getPool} from "./pool";

export function mediaDir() {
  return process.env.MEDIA_DIR || path.join(process.cwd(), "data", "media");
}

const statements = [
  `CREATE TABLE IF NOT EXISTS documents (
    key text NOT NULL,
    locale text NOT NULL,
    body jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (key, locale)
  )`,
  `CREATE TABLE IF NOT EXISTS photos (
    id uuid PRIMARY KEY,
    storage_path text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    id integer PRIMARY KEY CHECK (id = 1),
    password_hash text NOT NULL,
    failures integer NOT NULL DEFAULT 0,
    locked_until timestamptz,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
];

let ready: Promise<void> | null = null;

export function ensureReady() {
  if (!ready) {
    ready = prepare().catch((error: unknown) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

async function prepare() {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock(641238)");
    for (const statement of statements) {
      await client.query(statement);
    }
    const {seedIfEmpty} = await import("./seed");
    await seedIfEmpty(client);
  } finally {
    await client.query("SELECT pg_advisory_unlock(641238)").catch(() => undefined);
    client.release();
  }
}
