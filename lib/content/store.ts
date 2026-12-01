import type {PoolClient} from "pg";
import type {Catalog, Chrome} from "@/content/types";
import {parseCatalog, parseChrome} from "@/lib/content/parse";
import {clearPhoto} from "@/lib/content/usages";
import {getPool, withTransaction} from "@/lib/db/pool";
import {ensureReady} from "@/lib/db/schema";
import {removeImage, writeImage, type IncomingImage} from "@/lib/media/files";

export type PhotoRow = {
  id: string;
  storage_path: string;
  updated_at: Date;
  alt_fr: string;
  alt_en: string;
  focus_x: number;
  focus_y: number;
};

export type PhotoDetails = {
  altFr: string;
  altEn: string;
  focusX: number;
  focusY: number;
};

const saveFailed = "L'enregistrement n'a pas abouti. Le site n'a pas changé. Réessayez.";

export async function readDocuments() {
  await ensureReady();
  const pool = getPool();
  const docs = await pool.query<{key: string; locale: string; body: unknown; updated_at: Date}>(
    "SELECT key, locale, body, updated_at FROM documents",
  );
  const photos = await pool.query<PhotoRow>(
    "SELECT id, storage_path, updated_at, alt_fr, alt_en, focus_x, focus_y FROM photos ORDER BY created_at",
  );

  const catalogs = {fr: null as Catalog | null, en: null as Catalog | null};
  const chrome = {fr: null as Chrome | null, en: null as Chrome | null};
  let updatedAt = new Date(0);

  for (const row of docs.rows) {
    if (row.updated_at > updatedAt) updatedAt = row.updated_at;
    if (row.locale !== "fr" && row.locale !== "en") continue;
    if (row.key === "catalog") catalogs[row.locale] = parseCatalog(row.body);
    if (row.key === "chrome") chrome[row.locale] = parseChrome(row.body);
  }

  if (!catalogs.fr || !catalogs.en || !chrome.fr || !chrome.en) return null;

  return {
    fr: catalogs.fr,
    en: catalogs.en,
    chromeFr: chrome.fr,
    chromeEn: chrome.en,
    photos: photos.rows,
    updatedAt: updatedAt.toISOString(),
  };
}

export async function saveCatalogs(fr: Catalog, en: Catalog) {
  return saveBodies("catalog", fr, en);
}

export async function saveChrome(fr: Chrome, en: Chrome) {
  return saveBodies("chrome", fr, en);
}

async function saveBodies(key: "catalog" | "chrome", fr: unknown, en: unknown) {
  try {
    await ensureReady();
    await withTransaction(async (client) => {
      await upsert(client, key, "fr", fr);
      await upsert(client, key, "en", en);
    });
    return {ok: true as const};
  } catch (error) {
    console.error(error);
    return {ok: false as const, error: saveFailed};
  }
}

async function upsert(client: PoolClient, key: string, locale: string, body: unknown) {
  await client.query(
    `INSERT INTO documents (key, locale, body, updated_at)
     VALUES ($1, $2, $3::jsonb, now())
     ON CONFLICT (key, locale)
     DO UPDATE SET body = EXCLUDED.body, updated_at = now()`,
    [key, locale, JSON.stringify(body)],
  );
}

export async function insertPhoto(image: IncomingImage) {
  const id = crypto.randomUUID();
  const filename = await writeImage(id, image.ext, image.bytes);
  try {
    await ensureReady();
    await getPool().query("INSERT INTO photos (id, storage_path) VALUES ($1, $2)", [id, filename]);
    return {ok: true as const, id};
  } catch (error) {
    await removeImage(filename);
    console.error(error);
    return {ok: false as const, error: saveFailed};
  }
}

export async function replacePhoto(id: string, image: IncomingImage) {
  await ensureReady();
  const current = await getPool().query<{storage_path: string}>("SELECT storage_path FROM photos WHERE id = $1", [id]);
  const row = current.rows[0];
  if (!row) return {ok: false as const, error: "Cette photo n'est plus dans l'album."};
  const filename = await writeImage(`${id}-${Date.now()}`, image.ext, image.bytes);
  try {
    await getPool().query("UPDATE photos SET storage_path = $2, updated_at = now() WHERE id = $1", [
      id,
      filename,
    ]);
    await removeImage(row.storage_path);
    return {ok: true as const};
  } catch (error) {
    await removeImage(filename);
    console.error(error);
    return {ok: false as const, error: saveFailed};
  }
}

export async function updatePhotoDetails(id: string, details: PhotoDetails) {
  try {
    await ensureReady();
    const result = await getPool().query(
      "UPDATE photos SET alt_fr = $2, alt_en = $3, focus_x = $4, focus_y = $5 WHERE id = $1",
      [id, details.altFr, details.altEn, details.focusX, details.focusY],
    );
    if (result.rowCount === 0) return {ok: false as const, error: "Cette photo n'est plus dans l'album."};
    return {ok: true as const};
  } catch (error) {
    console.error(error);
    return {ok: false as const, error: saveFailed};
  }
}

export async function deletePhoto(id: string) {
  try {
    await ensureReady();
    const removed = await withTransaction(async (client) => {
      const docs = await client.query<{locale: string; body: unknown}>(
        "SELECT locale, body FROM documents WHERE key = 'catalog' FOR UPDATE",
      );
      const photo = await client.query<{storage_path: string}>("SELECT storage_path FROM photos WHERE id = $1", [id]);
      const filename = photo.rows[0]?.storage_path;
      if (!filename) return null;
      for (const row of docs.rows) {
        const catalog = parseCatalog(row.body);
        if (!catalog) throw new Error("Catalogue illisible");
        await upsert(client, "catalog", row.locale, clearPhoto(catalog, id));
      }
      await client.query("DELETE FROM photos WHERE id = $1", [id]);
      return filename;
    });
    if (removed) await removeImage(removed);
    return {ok: true as const};
  } catch (error) {
    console.error(error);
    return {ok: false as const, error: saveFailed};
  }
}

export async function readPhotoFile(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  await ensureReady();
  const result = await getPool().query<{storage_path: string}>("SELECT storage_path FROM photos WHERE id = $1", [id]);
  const filename = result.rows[0]?.storage_path;
  if (!filename) return null;
  const {readStoredImage} = await import("@/lib/media/files");
  return readStoredImage(filename);
}
