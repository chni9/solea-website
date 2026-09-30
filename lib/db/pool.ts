import {Pool, type PoolClient} from "pg";

const globalForPg = globalThis as unknown as {soleaPool?: Pool};

export function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL manquant");
  }

  if (!globalForPg.soleaPool) {
    globalForPg.soleaPool = new Pool({connectionString});
  }

  return globalForPg.soleaPool;
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
