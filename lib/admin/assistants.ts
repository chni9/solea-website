import {getPool} from "@/lib/db/pool";
import {passwordEpoch} from "./operations";

export type AssistantConnection = {id: string; client: string; createdAt: Date; lastUsedAt: Date | null};

export function assistantUrl() {
  const base = process.env.MCP_PUBLIC_URL?.replace(/\/+$/, "");
  return base ? `${base}/mcp` : null;
}

async function tablesExist() {
  const result = await getPool().query<{exists: boolean}>("SELECT to_regclass('public.mcp_grants') IS NOT NULL AS exists");
  return result.rows[0]?.exists ?? false;
}

/** Connections made since the last password change: older ones no longer work. */
export async function listConnections(): Promise<AssistantConnection[]> {
  const epoch = await passwordEpoch();
  if (!epoch || !(await tablesExist())) return [];
  const result = await getPool().query<{id: string; client: string; created_at: Date; last_used_at: Date | null}>(
    `SELECT g.id, coalesce(nullif(c.name, ''), 'Assistant IA') AS client, g.created_at, g.last_used_at
     FROM mcp_grants g JOIN mcp_clients c ON c.client_id = g.client_id
     WHERE g.revoked_at IS NULL AND g.refresh_expires_at > now() AND g.epoch = $1
     ORDER BY g.created_at DESC`,
    [epoch],
  );
  return result.rows.map((row) => ({id: row.id, client: row.client, createdAt: row.created_at, lastUsedAt: row.last_used_at}));
}

export async function revokeConnection(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id) || !(await tablesExist())) return;
  await getPool().query("UPDATE mcp_grants SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL", [id]);
}
