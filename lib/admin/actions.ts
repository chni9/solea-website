"use server";

import {revalidatePath} from "next/cache";
import {redirect, unstable_rethrow} from "next/navigation";
import {insertPhoto} from "@/lib/content/store";
import {clearSession, requireSession, writeSession} from "@/lib/auth/session";
import {hashPassword, verifyPassword} from "@/lib/auth/password";
import {ensureReady} from "@/lib/db/schema";
import {withTransaction} from "@/lib/db/pool";
import {readImage} from "@/lib/media/files";
import {
  addPhoto,
  blockId,
  checkAdminPassword,
  createDay,
  createPole,
  deleteDay,
  deletePole,
  failed,
  moveBlock as moveHomeBlock,
  moveDay as moveProgrammeDay,
  movePole as movePoleEntry,
  removePhoto,
  replacePhotoFile,
  saveSection,
  setBlockVisible,
  unavailable,
  updatePhoto,
  withDocuments,
} from "./operations";
import {revokeConnection} from "./assistants";
import {setPath} from "./validate";

export type FormState = {
  error?: string;
  warnings?: string[];
  savedAt?: string;
  notice?: string;
};

export async function saveSlice(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSession();
  try {
    const target = String(formData.get("target") ?? "");
    const extra = String(formData.get("extra") ?? "");
    const frSlice = JSON.parse(String(formData.get("fr") ?? "")) as unknown;
    const enSlice = JSON.parse(String(formData.get("en") ?? "")) as unknown;
    const uploaded = await applyUploads(formData, frSlice, enSlice);
    if (uploaded) return {error: uploaded};

    const saved = await withDocuments((data) => saveSection(data, target, extra, {fr: frSlice, en: enSlice}));
    if (!saved.ok) return {error: saved.error};
    if (target === "pole" && saved.slug && saved.slug !== extra) redirect(`/admin/poles/${saved.slug}?enligne=1`);
    return {warnings: saved.warnings, savedAt: new Date().toISOString()};
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return {error: failed};
  }
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const checked = await checkAdminPassword(String(formData.get("password") ?? ""));
  if (!checked.ok) return {error: checked.error};
  try {
    await writeSession();
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return {error: unavailable};
  }
  redirect("/admin");
}

export async function logout() {
  await clearSession();
  redirect("/admin/login");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSession();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!next) return {error: "Indiquez un mot de passe."};
  if (next !== confirm) return {error: "Les deux nouveaux mots de passe sont différents."};
  try {
    await ensureReady();
    const result = await withTransaction(async (client) => {
      const row = await client.query<{password_hash: string}>("SELECT password_hash FROM settings WHERE id = 1 FOR UPDATE");
      const settings = row.rows[0];
      if (!settings) return {error: unavailable};
      if (!(await verifyPassword(current, settings.password_hash))) {
        return {error: "Ce mot de passe n'est pas le bon."};
      }
      await client.query("UPDATE settings SET password_hash = $1, updated_at = now() WHERE id = 1", [
        await hashPassword(next),
      ]);
      return {ok: true as const};
    });
    if ("error" in result) return result;
    return {notice: "Le mot de passe est changé."};
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return {error: failed};
  }
}

export async function addPole() {
  await requireSession();
  const created = await createPole();
  if (!created.ok || !created.slug) redirect("/admin/poles?erreur=1");
  redirect(`/admin/poles/${created.slug}`);
}

export async function movePole(formData: FormData) {
  await requireSession();
  const moved = await movePoleEntry(String(formData.get("slug") ?? ""), {offset: Number(formData.get("direction"))});
  redirect(moved.ok || moved.status < 500 ? "/admin/poles" : "/admin/poles?erreur=1");
}

export async function removePole(formData: FormData) {
  await requireSession();
  const removed = await deletePole(String(formData.get("slug") ?? ""));
  redirect(removed.ok || removed.status === 404 ? "/admin/poles" : "/admin/poles?erreur=1");
}

export async function moveBlock(formData: FormData) {
  await requireSession();
  const id = blockId(formData.get("id"));
  const moved = id ? await moveHomeBlock(id, {offset: Number(formData.get("direction"))}) : null;
  redirect(!moved || moved.ok || moved.status < 500 ? "/admin/accueil" : "/admin/accueil?erreur=1");
}

export async function toggleBlock(formData: FormData) {
  await requireSession();
  const id = blockId(formData.get("id"));
  const saved = id ? await setBlockVisible(id) : null;
  redirect(saved && !saved.ok ? "/admin/accueil?erreur=1" : "/admin/accueil");
}

export async function addDay() {
  await requireSession();
  const created = await createDay();
  if (!created.ok) redirect("/admin/programme/jours?erreur=1");
  redirect(`/admin/programme/jours/${created.index}`);
}

export async function moveDay(formData: FormData) {
  await requireSession();
  const moved = await moveProgrammeDay(Number(formData.get("index")), {offset: Number(formData.get("direction"))});
  redirect(moved.ok || moved.status < 500 ? "/admin/programme/jours" : "/admin/programme/jours?erreur=1");
}

export async function removeDay(formData: FormData) {
  await requireSession();
  const removed = await deleteDay(Number(formData.get("index")));
  redirect(removed.ok ? "/admin/programme/jours" : "/admin/programme/jours?erreur=1");
}

export async function addAlbumPhoto(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSession();
  const image = await imageFrom(formData);
  if ("error" in image) return {error: image.error};
  const created = await addPhoto(image);
  if (!created.ok) return {error: created.error};
  revalidatePath("/admin/photos");
  return {notice: "La photo est dans l'album."};
}

export async function replaceAlbumPhoto(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSession();
  const image = await imageFrom(formData);
  if ("error" in image) return {error: image.error};
  const replaced = await replacePhotoFile(String(formData.get("id") ?? ""), image);
  if (!replaced.ok) return {error: replaced.error};
  return {notice: "La photo est remplacée partout où elle est utilisée."};
}

export async function saveAlbumPhotoDetails(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSession();
  const saved = await updatePhoto(String(formData.get("id") ?? ""), {
    altFr: String(formData.get("altFr") ?? ""),
    altEn: String(formData.get("altEn") ?? ""),
    focusX: Number(formData.get("focusX")),
    focusY: Number(formData.get("focusY")),
  });
  if (!saved.ok) return {error: saved.error};
  return {notice: "Enregistré. Le site est à jour."};
}

export async function removeAlbumPhoto(formData: FormData) {
  await requireSession();
  const removed = await removePhoto(String(formData.get("id") ?? ""));
  if (!removed.ok) redirect("/admin/photos?erreur=1");
  redirect("/admin/photos");
}

async function imageFrom(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return {error: "Choisissez une photo JPG, PNG ou WebP."};
  }
  return readImage(file);
}

async function applyUploads(formData: FormData, fr: unknown, en: unknown) {
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("upload:") || !(value instanceof File) || value.size === 0) continue;
    const image = await readImage(value);
    if ("error" in image) return image.error;
    const created = await insertPhoto(image);
    if (!created.ok) return created.error;
    const path = key.slice("upload:".length);
    setPath(fr, path, created.id);
    setPath(en, path, created.id);
  }
  return null;
}

export async function revokeAssistant(formData: FormData) {
  await requireSession();
  await revokeConnection(String(formData.get("id") ?? ""));
  revalidatePath("/admin/assistant");
}
