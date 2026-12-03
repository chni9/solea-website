import {revalidatePath} from "next/cache";
import {homeBlockIds, type Catalog, type Day, type HomeBlockId, type Pole} from "@/content/types";
import {parseCatalog, parseChrome} from "@/lib/content/parse";
import {slugify, uniqueSlug} from "@/lib/content/slug";
import {
  deletePhoto,
  insertPhoto,
  readDocuments,
  replacePhoto,
  saveCatalogs,
  saveChrome,
  updatePhotoDetails,
  type PhotoDetails,
} from "@/lib/content/store";
import {verifyPassword} from "@/lib/auth/password";
import {getPool, withTransaction} from "@/lib/db/pool";
import {ensureReady} from "@/lib/db/schema";
import type {IncomingImage} from "@/lib/media/files";
import {pickHome, pickProgramme} from "./pick";
import {
  chromeSchema,
  contactSchema,
  daySchema,
  heroSchema,
  homeMetaSchema,
  homeSection,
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
import {normalizeSlice, projectSlice, type Slice} from "./validate";

export const failed = "L'enregistrement n'a pas abouti. Le site n'a pas changé. Réessayez.";
export const unavailable = "La base est indisponible. Réessayez dans un instant.";

export type Outcome<T extends object = object> = ({ok: true} & T) | {ok: false; error: string; status: number};
export type Documents = NonNullable<Awaited<ReturnType<typeof readDocuments>>>;
export type SlicePatch = {fr?: unknown; en?: unknown};
export type Move = {position: number} | {offset: number};

type Saved = Outcome<{warnings: string[]; slug?: string}>;

function fail(error: string, status = 400) {
  return {ok: false as const, error, status};
}

function published() {
  revalidatePath("/", "layout");
}

export function schemaFor(target: string): FieldSchema[] | null {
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

export function readSlice(data: Documents, target: string, extra: string): {fr: Slice; en: Slice} | null {
  if (target === "chrome") return {fr: {...data.chromeFr}, en: {...data.chromeEn}};
  if (target === "programme") return {fr: pickProgramme(data.fr), en: pickProgramme(data.en)};
  if (target === "polePage") return {fr: {...data.fr.polePage}, en: {...data.en.polePage}};
  if (target === "day") {
    const index = Number(extra);
    const fr = data.fr.days[index];
    const en = data.en.days[index];
    return fr && en ? {fr: {...fr}, en: {...en}} : null;
  }
  if (target === "pole") {
    const index = data.fr.poles.findIndex((pole) => pole.slug === extra);
    if (index < 0 || !data.en.poles[index]) return null;
    return {fr: {...data.fr.poles[index]}, en: {...data.en.poles[index]}};
  }
  const home = homeSection(target);
  if (!home) return null;
  return {fr: {...pickHome(data.fr, home.id)}, en: {...pickHome(data.en, home.id)}};
}

/** What a reader of the API sees: the current content, reduced to the fields that can be edited. */
export function editableSlice(data: Documents, target: string, extra: string): {fr: Slice; en: Slice} | null {
  const slice = readSlice(data, target, extra);
  const fields = schemaFor(target);
  if (!slice || !fields) return null;
  return {fr: projectSlice(fields, slice.fr), en: projectSlice(fields, slice.en)};
}

export async function saveSection(
  data: Documents,
  target: string,
  extra: string,
  slices: {fr: unknown; en: unknown},
  photoIds: Set<string> = new Set(data.photos.map((photo) => photo.id)),
): Promise<Saved> {
  const fields = schemaFor(target);
  if (!fields) return fail(failed, 404);
  const normalized = normalizeSlice(fields, slices.fr, slices.en, photoIds);
  if (!normalized.ok) return fail(normalized.error);

  if (target === "chrome") {
    const fr = parseChrome(normalized.fr);
    const en = parseChrome(normalized.en);
    if (!fr || !en) return fail(failed, 500);
    const saved = await saveChrome(fr, en);
    if (!saved.ok) return fail(saved.error, 500);
    published();
    return {ok: true, warnings: normalized.warnings};
  }

  const applied = applyCatalog(structuredClone(data.fr), structuredClone(data.en), target, extra, normalized.fr, normalized.en);
  if ("error" in applied) return applied;
  const fr = parseCatalog(applied.fr);
  const en = parseCatalog(applied.en);
  if (!fr || !en) return fail(failed, 500);
  const saved = await saveCatalogs(fr, en);
  if (!saved.ok) return fail(saved.error, 500);
  published();
  const slug = target === "pole" ? fr.poles.find((pole) => pole.slug === slugify(String(normalized.fr.slug)))?.slug : undefined;
  return {ok: true, warnings: normalized.warnings, slug};
}

const writes = globalThis as unknown as {soleaContentWrites?: Promise<unknown>};

/** Runs one read-modify-write of the content at a time: two parallel edits would otherwise overwrite each other. */
export function withDocuments<T extends object>(task: (data: Documents) => Promise<Outcome<T>>): Promise<Outcome<T>> {
  const run = async (): Promise<Outcome<T>> => {
    const data = await readDocuments();
    if (!data) return fail(unavailable, 503);
    return task(data);
  };
  const next = (writes.soleaContentWrites ?? Promise.resolve()).then(run, run);
  writes.soleaContentWrites = next.catch(() => undefined);
  return next;
}

export function patchSection(target: string, extra: string, patch: SlicePatch): Promise<Saved> {
  return withDocuments((data) => {
    const current = readSlice(data, target, extra);
    if (!current) return Promise.resolve(fail("Cet élément n'existe pas.", 404));
    return saveSection(data, target, extra, {
      fr: mergePatch(current.fr, patch.fr),
      en: mergePatch(current.en, patch.en),
    });
  });
}

function insertionIndex(length: number, position: number | undefined) {
  if (position === undefined) return length;
  return Number.isInteger(position) && position >= 0 && position <= length ? position : null;
}

const outOfRange = (length: number) => fail(`Choisissez une position entre 1 et ${length + 1}.`);

export function createPole(patch: SlicePatch = {}, position?: number): Promise<Saved> {
  return withDocuments((data) => {
    const index = insertionIndex(data.fr.poles.length, position);
    if (index === null) return Promise.resolve(outOfRange(data.fr.poles.length));
    const french = asRecord(patch.fr);
    const wanted = [french.slug, french.title].find((value) => typeof value === "string" && value.trim());
    const slug = uniqueSlug(slugify(typeof wanted === "string" ? wanted : "nouveau-pole"), new Set(data.fr.poles.map((pole) => pole.slug)));
    const blank: Pole = {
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
    data.fr.poles.splice(index, 0, blank);
    data.en.poles.splice(index, 0, {...blank, title: ""});
    const current = readSlice(data, "pole", slug);
    if (!current) return Promise.resolve(fail(failed, 500));
    return saveSection(data, "pole", slug, {
      fr: mergePatch(current.fr, {...french, slug}),
      en: mergePatch(current.en, patch.en),
    });
  });
}

export function movePole(slug: string, move: Move): Promise<Outcome> {
  return reorder((catalog) => catalog.poles.findIndex((pole) => pole.slug === slug), (catalog) => catalog.poles, move);
}

export function deletePole(slug: string): Promise<Outcome> {
  return removeEntry((catalog) => catalog.poles.findIndex((pole) => pole.slug === slug), (catalog) => catalog.poles);
}

export function createDay(patch: SlicePatch = {}, position?: number): Promise<Outcome<{warnings: string[]; index: number}>> {
  return withDocuments(async (data) => {
    const index = insertionIndex(data.fr.days.length, position);
    if (index === null) return outOfRange(data.fr.days.length);
    const blank: Day = {label: "", title: "Nouveau jour", morning: "", afternoon: ""};
    data.fr.days.splice(index, 0, blank);
    data.en.days.splice(index, 0, {...blank, title: ""});
    const current = readSlice(data, "day", String(index));
    if (!current) return fail(failed, 500);
    const saved = await saveSection(data, "day", String(index), {
      fr: mergePatch(current.fr, patch.fr),
      en: mergePatch(current.en, patch.en),
    });
    return saved.ok ? {ok: true, warnings: saved.warnings, index} : saved;
  });
}

export function moveDay(index: number, move: Move): Promise<Outcome> {
  return reorder((catalog) => (catalog.days[index] ? index : -1), (catalog) => catalog.days, move);
}

export function deleteDay(index: number): Promise<Outcome> {
  return removeEntry((catalog) => (catalog.days[index] ? index : -1), (catalog) => catalog.days);
}

export function blockId(value: unknown): HomeBlockId | null {
  return homeBlockIds.find((id) => id === value) ?? null;
}

export function moveBlock(id: HomeBlockId, move: Move): Promise<Outcome> {
  return reorder((catalog) => catalog.blocks.findIndex((block) => block.id === id), (catalog) => catalog.blocks, move);
}

/** `visible` undefined flips the current state, as the button in /admin does. */
export function setBlockVisible(id: HomeBlockId, visible?: boolean): Promise<Outcome> {
  return withDocuments((data) => {
    const blocks = data.fr.blocks.map((block) => (block.id === id ? {...block, visible: visible ?? !block.visible} : block));
    data.fr.blocks = blocks;
    data.en.blocks = structuredClone(blocks);
    return saveCatalogsAndPublish(data.fr, data.en);
  });
}

export async function addPhoto(image: IncomingImage): Promise<Outcome<{id: string}>> {
  const created = await insertPhoto(image);
  if (!created.ok) return fail(created.error, 500);
  published();
  return {ok: true, id: created.id};
}

export async function replacePhotoFile(id: string, image: IncomingImage): Promise<Outcome> {
  const replaced = await replacePhoto(id, image);
  if (!replaced.ok) return fail(replaced.error, replaced.error === failed ? 500 : 404);
  published();
  return {ok: true};
}

const photoMissing = "Cette photo n'est plus dans l'album.";

export function updatePhoto(id: string, patch: Partial<PhotoDetails>): Promise<Outcome> {
  return withDocuments(async (data) => {
    const row = data.photos.find((photo) => photo.id === id);
    if (!row) return fail(photoMissing, 404);
    const focus = (value: number | undefined, current: number) =>
      value === undefined || !Number.isFinite(value) ? current : Math.min(100, Math.max(0, Math.round(value)));
    const saved = await updatePhotoDetails(id, {
      altFr: (patch.altFr ?? row.alt_fr).trim().slice(0, 300),
      altEn: (patch.altEn ?? row.alt_en).trim().slice(0, 300),
      focusX: focus(patch.focusX, row.focus_x),
      focusY: focus(patch.focusY, row.focus_y),
    });
    if (!saved.ok) return fail(saved.error, saved.error === failed ? 500 : 404);
    published();
    return {ok: true};
  });
}

export function removePhoto(id: string): Promise<Outcome> {
  return withDocuments(async (data) => {
    if (!data.photos.some((photo) => photo.id === id)) return fail(photoMissing, 404);
    const removed = await deletePhoto(id);
    if (!removed.ok) return fail(removed.error, 500);
    published();
    return {ok: true};
  });
}

// The epoch changes only when the password changes, so it invalidates every assistant connection made before.
const epochSql = "(extract(epoch from updated_at) * 1000000)::bigint::text";

export async function checkAdminPassword(password: string): Promise<Outcome<{epoch: string}>> {
  try {
    await ensureReady();
    return await withTransaction(async (client) => {
      const row = await client.query<{password_hash: string; failures: number; locked_until: Date | null; epoch: string}>(
        `SELECT password_hash, failures, locked_until, ${epochSql} AS epoch FROM settings WHERE id = 1 FOR UPDATE`,
      );
      const settings = row.rows[0];
      if (!settings) return fail(unavailable, 503);
      if (settings.locked_until && settings.locked_until.getTime() > Date.now()) {
        return fail("Patientez trente secondes, puis réessayez.", 429);
      }
      if (!(await verifyPassword(password, settings.password_hash))) {
        const failures = settings.failures + 1;
        if (failures >= 5) {
          await client.query("UPDATE settings SET failures = 0, locked_until = now() + interval '30 seconds' WHERE id = 1");
        } else {
          await client.query("UPDATE settings SET failures = $1, locked_until = NULL WHERE id = 1", [failures]);
        }
        return fail("Ce mot de passe n'est pas le bon.", 401);
      }
      await client.query("UPDATE settings SET failures = 0, locked_until = NULL WHERE id = 1");
      return {ok: true as const, epoch: settings.epoch};
    });
  } catch (error) {
    console.error(error);
    return fail(unavailable, 503);
  }
}

export async function passwordEpoch() {
  await ensureReady();
  const result = await getPool().query<{epoch: string}>(`SELECT ${epochSql} AS epoch FROM settings WHERE id = 1`);
  return result.rows[0]?.epoch ?? null;
}

function reorder<T>(find: (catalog: Catalog) => number, list: (catalog: Catalog) => T[], move: Move): Promise<Outcome> {
  return withDocuments((data) => {
    const index = find(data.fr);
    if (index < 0) return Promise.resolve(fail("Cet élément n'existe pas.", 404));
    const length = list(data.fr).length;
    const to = "position" in move ? move.position : index + move.offset;
    if (!Number.isInteger(to) || to < 0 || to >= length) return Promise.resolve(fail(`Choisissez une position entre 1 et ${length}.`));
    if (to === index) return Promise.resolve({ok: true as const});
    shift(list(data.fr), index, to);
    shift(list(data.en), index, to);
    return saveCatalogsAndPublish(data.fr, data.en);
  });
}

function removeEntry<T>(find: (catalog: Catalog) => number, list: (catalog: Catalog) => T[]): Promise<Outcome> {
  return withDocuments((data) => {
    const index = find(data.fr);
    if (index < 0) return Promise.resolve(fail("Cet élément n'existe pas.", 404));
    list(data.fr).splice(index, 1);
    list(data.en).splice(index, 1);
    return saveCatalogsAndPublish(data.fr, data.en);
  });
}

async function saveCatalogsAndPublish(fr: Catalog, en: Catalog): Promise<Outcome> {
  const saved = await saveCatalogs(fr, en);
  if (!saved.ok) return fail(saved.error, 500);
  published();
  return {ok: true};
}

function applyCatalog(
  fr: Catalog,
  en: Catalog,
  target: string,
  extra: string,
  sliceFr: Slice,
  sliceEn: Slice,
): {fr: Catalog; en: Catalog} | {ok: false; error: string; status: number} {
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
    if (!fr.days[index] || !en.days[index]) return fail(failed, 404);
    fr.days[index] = sliceFr as Day;
    en.days[index] = sliceEn as Day;
  } else if (target === "pole") {
    const index = fr.poles.findIndex((pole) => pole.slug === extra);
    if (index < 0) return fail(failed, 404);
    const slug = slugify(String(sliceFr.slug ?? ""));
    if (fr.poles.some((pole, item) => pole.slug === slug && item !== index)) {
      return fail("Cette adresse est déjà utilisée.", 409);
    }
    const previous = fr.poles[index].slug;
    const formerSlugs = [...fr.poles[index].formerSlugs, previous].filter(
      (item, position, all) => item !== slug && all.indexOf(item) === position,
    );
    fr.poles[index] = {...(sliceFr as unknown as Pole), slug, formerSlugs};
    en.poles[index] = {...(sliceEn as unknown as Pole), slug, formerSlugs};
  } else {
    return fail(failed, 404);
  }
  return {fr, en};
}

function mergePatch(base: unknown, patch: unknown): unknown {
  if (patch === undefined) return base;
  if (isRecord(base) && isRecord(patch)) {
    const merged: Record<string, unknown> = {...base};
    for (const [key, value] of Object.entries(patch)) merged[key] = mergePatch(base[key], value);
    return merged;
  }
  return patch;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function shift<T>(items: T[], from: number, to: number) {
  const [item] = items.splice(from, 1);
  items.splice(to, 0, item);
}
