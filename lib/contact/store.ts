import {getPool} from "@/lib/db/pool";
import {ensureReady} from "@/lib/db/schema";

export type ContactAbout = "self" | "parent" | "couple";

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string;
  about: ContactAbout;
  message: string;
  createdAt: Date;
  readAt: Date | null;
};

const abouts = new Set<ContactAbout>(["self", "parent", "couple"]);

export function isContactAbout(value: string): value is ContactAbout {
  return abouts.has(value as ContactAbout);
}

export async function insertMessage(input: {
  name: string;
  email: string;
  phone: string;
  about: ContactAbout;
  message: string;
}) {
  await ensureReady();
  const id = crypto.randomUUID();
  await getPool().query(
    `INSERT INTO messages (id, name, email, phone, about, message)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, input.name, input.email, input.phone, input.about, input.message],
  );
  return id;
}

export async function listMessages() {
  await ensureReady();
  const result = await getPool().query<{
    id: string;
    name: string;
    email: string;
    phone: string;
    about: string;
    message: string;
    created_at: Date;
    read_at: Date | null;
  }>("SELECT id, name, email, phone, about, message, created_at, read_at FROM messages ORDER BY created_at DESC");
  return result.rows.map(toMessage).filter((item): item is ContactMessage => item !== null);
}

export async function getMessage(id: string) {
  await ensureReady();
  const result = await getPool().query<{
    id: string;
    name: string;
    email: string;
    phone: string;
    about: string;
    message: string;
    created_at: Date;
    read_at: Date | null;
  }>("SELECT id, name, email, phone, about, message, created_at, read_at FROM messages WHERE id = $1", [id]);
  const row = result.rows[0];
  return row ? toMessage(row) : null;
}

export async function countUnread() {
  try {
    await ensureReady();
    const result = await getPool().query<{count: string}>(
      "SELECT count(*)::text AS count FROM messages WHERE read_at IS NULL",
    );
    return Number(result.rows[0]?.count ?? 0);
  } catch (error) {
    console.error(error);
    return 0;
  }
}

export async function markMessageRead(id: string) {
  await ensureReady();
  await getPool().query("UPDATE messages SET read_at = now() WHERE id = $1 AND read_at IS NULL", [id]);
}

function toMessage(row: {
  id: string;
  name: string;
  email: string;
  phone: string;
  about: string;
  message: string;
  created_at: Date;
  read_at: Date | null;
}): ContactMessage | null {
  if (!isContactAbout(row.about)) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    about: row.about,
    message: row.message,
    createdAt: row.created_at,
    readAt: row.read_at,
  };
}
