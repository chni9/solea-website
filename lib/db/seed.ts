import {copyFile, mkdir, unlink} from "fs/promises";
import path from "path";
import type {PoolClient} from "pg";
import {mediaFiles} from "@/content/media";
import {en} from "@/content/en";
import {fr} from "@/content/fr";
import {mediaIds, type MediaId} from "@/content/types";
import messagesEn from "@/messages/en.json";
import messagesFr from "@/messages/fr.json";
import {hashPassword} from "@/lib/auth/password";
import {toCatalog} from "@/lib/content/convert";
import {mediaDir} from "./schema";

export async function seedIfEmpty(client: PoolClient) {
  await client.query("BEGIN");
  const copied: string[] = [];
  try {
    const settings = await client.query("SELECT 1 FROM settings WHERE id = 1");
    if (settings.rowCount === 0) {
      const password = process.env.ADMIN_PASSWORD;
      if (!password) throw new Error("ADMIN_PASSWORD manquant");
      await client.query("INSERT INTO settings (id, password_hash) VALUES (1, $1)", [
        await hashPassword(password),
      ]);
    }

    const existing = await client.query("SELECT 1 FROM documents WHERE key = 'catalog' LIMIT 1");
    if ((existing.rowCount ?? 0) > 0) {
      await client.query("COMMIT");
      return;
    }

    await mkdir(mediaDir(), {recursive: true});
    const photoIds = new Map<MediaId, string | null>();
    for (const mediaId of mediaIds) {
      const publicPath = mediaFiles[mediaId];
      if (!publicPath) {
        photoIds.set(mediaId, null);
        continue;
      }
      const source = path.join(process.cwd(), "public", publicPath.replace(/^\//, ""));
      const id = crypto.randomUUID();
      const filename = `${id}${path.extname(publicPath) || ".jpg"}`;
      const destination = path.join(/*turbopackIgnore: true*/ mediaDir(), filename);
      try {
        await copyFile(source, destination);
      } catch {
        photoIds.set(mediaId, null);
        continue;
      }
      copied.push(destination);
      await client.query(
        "INSERT INTO photos (id, storage_path) VALUES ($1, $2)",
        [id, filename],
      );
      photoIds.set(mediaId, id);
    }

    const catalogs = {fr: toCatalog(fr, photoIds), en: toCatalog(en, photoIds)};
    for (const locale of ["fr", "en"] as const) {
      await client.query(
        "INSERT INTO documents (key, locale, body) VALUES ('catalog', $1, $2::jsonb)",
        [locale, JSON.stringify(catalogs[locale])],
      );
      await client.query(
        "INSERT INTO documents (key, locale, body) VALUES ('chrome', $1, $2::jsonb)",
        [locale, JSON.stringify(locale === "fr" ? messagesFr : messagesEn)],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    await Promise.all(copied.map((file) => unlink(file).catch(() => undefined)));
    throw error;
  }
}
