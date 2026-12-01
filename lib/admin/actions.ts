"use server";

import {revalidatePath} from "next/cache";
import {redirect, unstable_rethrow} from "next/navigation";
import {homeBlockIds, type Catalog, type Day, type HomeBlockId, type Pole} from "@/content/types";
import {parseCatalog, parseChrome} from "@/lib/content/parse";
import {uniqueSlug, slugify} from "@/lib/content/slug";
import {
  deletePhoto,
  insertPhoto,
  readDocuments,
  replacePhoto,
  saveCatalogs,
  saveChrome,
  updatePhotoDetails,
} from "@/lib/content/store";
import {clearSession, requireSession, writeSession} from "@/lib/auth/session";
import {hashPassword, verifyPassword} from "@/lib/auth/password";
import {ensureReady} from "@/lib/db/schema";
import {withTransaction} from "@/lib/db/pool";
import {readImage} from "@/lib/media/files";
import {
  chromeSchema,
  contactSchema,
  daySchema,
  heroSchema,
  homeMetaSchema,
  methodSchema,
  polePageSchema,
  poleSchema,
  polesIntroSchema,
  programmeSchema,
  staySchema,
  statsSchema,
  teamSchema,
  technologySchema,
  trustSchema,
  tunisiaSchema,
  type FieldSchema,
} from "./schema";
import {normalizeSlice, setPath, type Slice} from "./validate";

const failed = "L'enregistrement n'a pas abouti. Le site n'a pas changé. Réessayez.";
const unavailable = "La base est indisponible. Réessayez dans un instant.";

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
    const data = await readDocuments();
    if (!data) return {error: unavailable};
    const photoIds = new Set(data.photos.map((photo) => photo.id));
    const uploaded = await applyUploads(formData, frSlice, enSlice, photoIds);
    if (uploaded) return {error: uploaded};

    const fields = schemaFor(target);
    if (!fields) return {error: failed};
    const normalized = normalizeSlice(fields, frSlice, enSlice, photoIds);
    if (!normalized.ok) return {error: normalized.error};

    if (target === "chrome") {
      const fr = parseChrome(normalized.fr);
      const en = parseChrome(normalized.en);
      if (!fr || !en) return {error: failed};
      const saved = await saveChrome(fr, en);
      if (!saved.ok) return {error: saved.error};
      revalidatePath("/", "layout");
      return {warnings: normalized.warnings, savedAt: new Date().toISOString()};
    }

    const applied = applyCatalog(structuredClone(data.fr), structuredClone(data.en), target, extra, normalized.fr, normalized.en);
    if ("error" in applied) return applied;
    const fr = parseCatalog(applied.fr);
    const en = parseCatalog(applied.en);
    if (!fr || !en) return {error: failed};
    const saved = await saveCatalogs(fr, en);
    if (!saved.ok) return {error: saved.error};
    revalidatePath("/", "layout");
    if (target === "pole") {
      const slug = fr.poles.find((pole) => pole.slug === slugify(String(normalized.fr.slug)))?.slug;
      if (slug && slug !== extra) redirect(`/admin/poles/${slug}?enligne=1`);
    }
    return {warnings: normalized.warnings, savedAt: new Date().toISOString()};
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return {error: failed};
  }
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  try {
    await ensureReady();
    const result = await withTransaction(async (client) => {
      const row = await client.query<{password_hash: string; failures: number; locked_until: Date | null}>(
        "SELECT password_hash, failures, locked_until FROM settings WHERE id = 1 FOR UPDATE",
      );
      const settings = row.rows[0];
      if (!settings) return {error: unavailable};
      if (settings.locked_until && settings.locked_until.getTime() > Date.now()) {
        return {error: "Patientez trente secondes, puis réessayez."};
      }
      const matches = await verifyPassword(password, settings.password_hash);
      if (!matches) {
        const failures = settings.failures + 1;
        if (failures >= 5) {
          await client.query("UPDATE settings SET failures = 0, locked_until = now() + interval '30 seconds' WHERE id = 1");
        } else {
          await client.query("UPDATE settings SET failures = $1, locked_until = NULL WHERE id = 1", [failures]);
        }
        return {error: "Ce mot de passe n'est pas le bon."};
      }
      await client.query("UPDATE settings SET failures = 0, locked_until = NULL WHERE id = 1");
      return {ok: true as const};
    });
    if ("error" in result) return result;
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
  const data = await readDocuments();
  if (!data) redirect("/admin/poles?erreur=1");
  const slug = uniqueSlug("nouveau-pole", new Set(data.fr.poles.map((pole) => pole.slug)));
  const french: Pole = {
    slug,
    title: "Nouveau pôle",
    lede: "",
    sessions: [],
    outcome: "",
    staff: "",
    capacity: "",
    photoCaption: "",
    photoId: null,
    formerSlugs: [],
  };
  const english: Pole = {...french, title: "", photoCaption: ""};
  data.fr.poles.push(french);
  data.en.poles.push(english);
  const saved = await saveCatalogs(data.fr, data.en);
  if (!saved.ok) redirect("/admin/poles?erreur=1");
  revalidatePath("/", "layout");
  redirect(`/admin/poles/${slug}`);
}

export async function movePole(formData: FormData) {
  await moveBySlug(formData);
}

export async function removePole(formData: FormData) {
  await requireSession();
  const slug = String(formData.get("slug") ?? "");
  const data = await readDocuments();
  if (!data) redirect("/admin/poles?erreur=1");
  const index = data.fr.poles.findIndex((pole) => pole.slug === slug);
  if (index < 0) redirect("/admin/poles");
  data.fr.poles.splice(index, 1);
  data.en.poles.splice(index, 1);
  const saved = await saveCatalogs(data.fr, data.en);
  if (!saved.ok) redirect("/admin/poles?erreur=1");
  revalidatePath("/", "layout");
  redirect("/admin/poles");
}

function blockId(value: FormDataEntryValue | null): HomeBlockId | null {
  return homeBlockIds.find((id) => id === value) ?? null;
}

async function saveBlocks(change: (blocks: Catalog["blocks"]) => boolean) {
  await requireSession();
  const data = await readDocuments();
  if (!data) redirect("/admin/accueil?erreur=1");
  const blocks = structuredClone(data.fr.blocks);
  if (change(blocks)) {
    data.fr.blocks = blocks;
    data.en.blocks = structuredClone(blocks);
    const saved = await saveCatalogs(data.fr, data.en);
    if (!saved.ok) redirect("/admin/accueil?erreur=1");
    revalidatePath("/", "layout");
  }
  redirect("/admin/accueil");
}

export async function moveBlock(formData: FormData) {
  const id = blockId(formData.get("id"));
  const direction = Number(formData.get("direction"));
  await saveBlocks((blocks) => {
    const index = blocks.findIndex((block) => block.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= blocks.length) return false;
    swap(blocks, index, target);
    return true;
  });
}

export async function toggleBlock(formData: FormData) {
  const id = blockId(formData.get("id"));
  await saveBlocks((blocks) => {
    const block = blocks.find((item) => item.id === id);
    if (!block) return false;
    block.visible = !block.visible;
    return true;
  });
}

export async function addDay() {
  await requireSession();
  const data = await readDocuments();
  if (!data) redirect("/admin/programme/jours?erreur=1");
  const french: Day = {label: "", title: "Nouveau jour", morning: "", afternoon: ""};
  const english: Day = {...french, title: ""};
  data.fr.days.push(french);
  data.en.days.push(english);
  const saved = await saveCatalogs(data.fr, data.en);
  if (!saved.ok) redirect("/admin/programme/jours?erreur=1");
  revalidatePath("/", "layout");
  redirect(`/admin/programme/jours/${data.fr.days.length - 1}`);
}

export async function moveDay(formData: FormData) {
  await requireSession();
  const index = Number(formData.get("index"));
  const direction = Number(formData.get("direction"));
  const data = await readDocuments();
  if (!data || !Number.isInteger(index)) redirect("/admin/programme/jours?erreur=1");
  const target = index + direction;
  if (target < 0 || target >= data.fr.days.length) redirect("/admin/programme/jours");
  swap(data.fr.days, index, target);
  swap(data.en.days, index, target);
  const saved = await saveCatalogs(data.fr, data.en);
  if (!saved.ok) redirect("/admin/programme/jours?erreur=1");
  revalidatePath("/", "layout");
  redirect("/admin/programme/jours");
}

export async function removeDay(formData: FormData) {
  await requireSession();
  const index = Number(formData.get("index"));
  const data = await readDocuments();
  if (!data || !data.fr.days[index]) redirect("/admin/programme/jours?erreur=1");
  data.fr.days.splice(index, 1);
  data.en.days.splice(index, 1);
  const saved = await saveCatalogs(data.fr, data.en);
  if (!saved.ok) redirect("/admin/programme/jours?erreur=1");
  revalidatePath("/", "layout");
  redirect("/admin/programme/jours");
}

export async function addAlbumPhoto(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSession();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return {error: "Choisissez une photo JPG, PNG ou WebP."};
  }
  const image = await readImage(file);
  if ("error" in image) return {error: image.error};
  const created = await insertPhoto(image);
  if (!created.ok) return {error: created.error};
  revalidatePath("/admin/photos");
  return {notice: "La photo est dans l'album."};
}

export async function replaceAlbumPhoto(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSession();
  const id = String(formData.get("id") ?? "");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return {error: "Choisissez une photo JPG, PNG ou WebP."};
  }
  const image = await readImage(file);
  if ("error" in image) return {error: image.error};
  const replaced = await replacePhoto(id, image);
  if (!replaced.ok) return {error: replaced.error};
  revalidatePath("/", "layout");
  return {notice: "La photo est remplacée partout où elle est utilisée."};
}

export async function saveAlbumPhotoDetails(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSession();
  const id = String(formData.get("id") ?? "");
  const focus = (key: string) => {
    const value = Number(formData.get(key));
    return Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 50;
  };
  const saved = await updatePhotoDetails(id, {
    altFr: String(formData.get("altFr") ?? "").trim().slice(0, 300),
    altEn: String(formData.get("altEn") ?? "").trim().slice(0, 300),
    focusX: focus("focusX"),
    focusY: focus("focusY"),
  });
  if (!saved.ok) return {error: saved.error};
  revalidatePath("/", "layout");
  return {notice: "Enregistré. Le site est à jour."};
}

export async function removeAlbumPhoto(formData: FormData) {
  await requireSession();
  const id = String(formData.get("id") ?? "");
  const removed = await deletePhoto(id);
  if (!removed.ok) redirect("/admin/photos?erreur=1");
  revalidatePath("/", "layout");
  redirect("/admin/photos");
}

async function moveBySlug(formData: FormData) {
  await requireSession();
  const slug = String(formData.get("slug") ?? "");
  const direction = Number(formData.get("direction"));
  const data = await readDocuments();
  if (!data) redirect("/admin/poles?erreur=1");
  const index = data.fr.poles.findIndex((pole) => pole.slug === slug);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= data.fr.poles.length) redirect("/admin/poles");
  swap(data.fr.poles, index, target);
  swap(data.en.poles, index, target);
  const saved = await saveCatalogs(data.fr, data.en);
  if (!saved.ok) redirect("/admin/poles?erreur=1");
  revalidatePath("/", "layout");
  redirect("/admin/poles");
}

function schemaFor(target: string): FieldSchema[] | null {
  switch (target) {
    case "hero":
      return heroSchema;
    case "stats":
      return statsSchema;
    case "method":
      return methodSchema;
    case "poles":
      return polesIntroSchema;
    case "stay":
      return staySchema;
    case "technology":
      return technologySchema;
    case "tunisia":
      return tunisiaSchema;
    case "trust":
      return trustSchema;
    case "team":
      return teamSchema;
    case "contact":
      return contactSchema;
    case "meta":
      return homeMetaSchema;
    case "programme":
      return programmeSchema;
    case "day":
      return daySchema;
    case "polePage":
      return polePageSchema;
    case "pole":
      return poleSchema;
    case "chrome":
      return chromeSchema;
    default:
      return null;
  }
}

function applyCatalog(
  fr: Catalog,
  en: Catalog,
  target: string,
  extra: string,
  sliceFr: Slice,
  sliceEn: Slice,
): {fr: Catalog; en: Catalog} | {error: string} {
  if (target === "hero") {
    fr.hero = {...fr.hero, ...(sliceFr as Partial<Catalog["hero"]>)};
    en.hero = {...en.hero, ...(sliceEn as Partial<Catalog["hero"]>)};
  } else if (target === "stats") {
    fr.stats = sliceFr.items as Catalog["stats"];
    en.stats = sliceEn.items as Catalog["stats"];
  } else if (target === "method") {
    fr.method = sliceFr as Catalog["method"];
    en.method = sliceEn as Catalog["method"];
  } else if (target === "poles") {
    fr.polesSection = sliceFr as Catalog["polesSection"];
    en.polesSection = sliceEn as Catalog["polesSection"];
  } else if (target === "stay") {
    fr.stay = sliceFr as Catalog["stay"];
    en.stay = sliceEn as Catalog["stay"];
  } else if (target === "technology") {
    fr.technology = {...fr.technology, ...(sliceFr as Partial<Catalog["technology"]>)};
    en.technology = {...en.technology, ...(sliceEn as Partial<Catalog["technology"]>)};
  } else if (target === "tunisia") {
    fr.tunisia = sliceFr as Catalog["tunisia"];
    en.tunisia = sliceEn as Catalog["tunisia"];
  } else if (target === "trust") {
    fr.trust = {...fr.trust, ...(sliceFr as Partial<Catalog["trust"]>)};
    en.trust = {...en.trust, ...(sliceEn as Partial<Catalog["trust"]>)};
  } else if (target === "team") {
    fr.team = sliceFr as Catalog["team"];
    en.team = sliceEn as Catalog["team"];
  } else if (target === "contact") {
    fr.contact = sliceFr as Catalog["contact"];
    en.contact = sliceEn as Catalog["contact"];
  } else if (target === "meta") {
    fr.meta = {...fr.meta, ...(sliceFr as Partial<Catalog["meta"]>)};
    en.meta = {...en.meta, ...(sliceEn as Partial<Catalog["meta"]>)};
  } else if (target === "programme") {
    const {programmeTitle, programmeDescription, ...programme} = sliceFr;
    const english = sliceEn;
    fr.programme = programme as Catalog["programme"];
    en.programme = {
      back: String(english.back ?? ""),
      kicker: String(english.kicker ?? ""),
      title: String(english.title ?? ""),
      lede: String(english.lede ?? ""),
      morning: String(english.morning ?? ""),
      afternoon: String(english.afternoon ?? ""),
      close: String(english.close ?? ""),
    };
    fr.meta = {
      ...fr.meta,
      programmeTitle: String(programmeTitle ?? ""),
      programmeDescription: String(programmeDescription ?? ""),
    };
    en.meta = {
      ...en.meta,
      programmeTitle: String(english.programmeTitle ?? ""),
      programmeDescription: String(english.programmeDescription ?? ""),
    };
  } else if (target === "polePage") {
    fr.polePage = sliceFr as Catalog["polePage"];
    en.polePage = sliceEn as Catalog["polePage"];
  } else if (target === "day") {
    const index = Number(extra);
    if (!fr.days[index] || !en.days[index]) return {error: failed};
    fr.days[index] = sliceFr as Day;
    en.days[index] = sliceEn as Day;
  } else if (target === "pole") {
    const index = fr.poles.findIndex((pole) => pole.slug === extra);
    if (index < 0) return {error: failed};
    const slug = slugify(String(sliceFr.slug ?? ""));
    if (fr.poles.some((pole, item) => pole.slug === slug && item !== index)) {
      return {error: "Cette adresse est déjà utilisée."};
    }
    const previous = fr.poles[index].slug;
    const formerSlugs = [...fr.poles[index].formerSlugs, previous].filter(
      (item, position, all) => item !== slug && all.indexOf(item) === position,
    );
    fr.poles[index] = {...(sliceFr as unknown as Pole), slug, formerSlugs};
    en.poles[index] = {...(sliceEn as unknown as Pole), slug, formerSlugs};
  } else {
    return {error: failed};
  }
  return {fr, en};
}

async function applyUploads(formData: FormData, fr: unknown, en: unknown, photoIds: Set<string>) {
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("upload:") || !(value instanceof File) || value.size === 0) continue;
    const image = await readImage(value);
    if ("error" in image) return image.error;
    const created = await insertPhoto(image);
    if (!created.ok) return created.error;
    const path = key.slice("upload:".length);
    setPath(fr, path, created.id);
    setPath(en, path, created.id);
    photoIds.add(created.id);
  }
  return null;
}

function swap<T>(items: T[], from: number, to: number) {
  const [item] = items.splice(from, 1);
  items.splice(to, 0, item);
}
