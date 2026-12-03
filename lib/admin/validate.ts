import type {FieldSchema} from "./schema";

type Bag = Record<string, unknown>;

export type Slice = Record<string, unknown>;

export type NormalizeResult =
  | {ok: true; fr: Slice; en: Slice; warnings: string[]}
  | {ok: false; error: string};

const mismatch = "Les deux langues n'ont pas le même nombre d'éléments. Rechargez la page.";

export function normalizeSlice(
  fields: FieldSchema[],
  fr: unknown,
  en: unknown,
  photoIds: Set<string>,
): NormalizeResult {
  const warnings: string[] = [];
  const left = asRecord(fr);
  const right = asRecord(en);
  if (!left || !right) return {ok: false, error: "L'enregistrement n'a pas abouti. Le site n'a pas changé. Réessayez."};
  const normalized = walk(fields, left, right, photoIds, warnings, "");
  if ("error" in normalized) return {ok: false, error: normalized.error};
  return {ok: true, fr: normalized.fr, en: normalized.en, warnings};
}

function walk(
  fields: FieldSchema[],
  fr: Bag,
  en: Bag,
  photoIds: Set<string>,
  warnings: string[],
  prefix: string,
): {fr: Slice; en: Slice} | {error: string} {
  const nextFr: Slice = {};
  const nextEn: Slice = {};

  for (const field of fields) {
    if (field.kind === "object") {
      const child = walk(
        field.fields,
        asRecord(fr[field.key]) ?? {},
        asRecord(en[field.key]) ?? {},
        photoIds,
        warnings,
        field.title,
      );
      if ("error" in child) return child;
      nextFr[field.key] = child.fr;
      nextEn[field.key] = child.en;
      continue;
    }

    if (field.kind === "text") {
      const french = asString(fr[field.key]);
      const english = asString(en[field.key]);
      if (field.required && !french.trim()) {
        if (field.key === "name") return {error: "Indiquez le nom en français."};
        if (field.key === "title" || field.key.endsWith("Title")) {
          return {error: "Indiquez le titre en français."};
        }
        return {error: `Indiquez « ${field.label} » en français.`};
      }
      const name = prefix ? `${prefix}, ${field.label}` : field.label;
      if (!french.trim()) warnings.push(`Texte français vide : ${name}`);
      if (!english.trim()) warnings.push(`Texte anglais vide : ${name}`);
      nextFr[field.key] = french;
      nextEn[field.key] = english;
      continue;
    }

    if (field.kind === "slug") {
      const slug = asString(fr[field.key]).trim();
      if (!slug) return {error: "Indiquez l'adresse de la page."};
      nextFr[field.key] = slug;
      nextEn[field.key] = slug;
      continue;
    }

    if (field.kind === "photo") {
      const id = fr[field.key];
      if (id === null || id === "") {
        nextFr[field.key] = null;
        nextEn[field.key] = null;
        continue;
      }
      if (typeof id !== "string" || !photoIds.has(id)) {
        return {error: "Cette photo n'est plus dans l'album. Rechargez la page."};
      }
      nextFr[field.key] = id;
      nextEn[field.key] = id;
      continue;
    }

    if (field.kind === "strings") {
      const french = stringList(fr[field.key]);
      const english = stringList(en[field.key]);
      if (!french || !english) return {error: mismatch};
      if (french.length !== english.length) return {error: mismatch};
      french.forEach((item, index) => {
        const name = prefix ? `${prefix}, ${field.item} ${index + 1}` : `${field.item} ${index + 1}`;
        if (!item.trim()) warnings.push(`Texte français vide : ${name}`);
        if (!english[index].trim()) warnings.push(`Texte anglais vide : ${name}`);
      });
      nextFr[field.key] = french;
      nextEn[field.key] = english;
      continue;
    }

    const french = asArray(fr[field.key]);
    const english = asArray(en[field.key]);
    if (!french || !english || french.length !== english.length) return {error: mismatch};
    const frItems: Slice[] = [];
    const enItems: Slice[] = [];
    for (let index = 0; index < french.length; index += 1) {
      const child = walk(
        field.fields,
        asRecord(french[index]) ?? {},
        asRecord(english[index]) ?? {},
        photoIds,
        warnings,
        `${field.item} ${index + 1}`,
      );
      if ("error" in child) return child;
      frItems.push(child.fr);
      enItems.push(child.en);
    }
    nextFr[field.key] = frItems;
    nextEn[field.key] = enItems;
  }

  return {fr: nextFr, en: nextEn};
}

function asRecord(value: unknown): Bag | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Bag;
  }
  return null;
}

function asArray(value: unknown): unknown[] | null {
  return Array.isArray(value) ? value : null;
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function stringList(value: unknown) {
  if (!Array.isArray(value)) return null;
  if (!value.every((item) => typeof item === "string")) return null;
  return value;
}

export function setPath(root: unknown, path: string, value: unknown) {
  const parts = path.split(".");
  let cursor: unknown = root;
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (Array.isArray(cursor)) cursor = cursor[Number(parts[index])];
    else if (cursor && typeof cursor === "object") cursor = (cursor as Bag)[parts[index]];
    else return;
  }
  const last = parts[parts.length - 1];
  if (Array.isArray(cursor)) cursor[Number(last)] = value;
  else if (cursor && typeof cursor === "object") (cursor as Bag)[last] = value;
}

/** Keeps only the fields a form or a tool can change. Stored fields the site no longer shows stay out of sight. */
export function projectSlice(fields: FieldSchema[], value: unknown): Slice {
  const source = asRecord(value) ?? {};
  const projected: Slice = {};
  for (const field of fields) {
    const current = source[field.key];
    if (field.kind === "object") projected[field.key] = projectSlice(field.fields, current);
    else if (field.kind === "list") projected[field.key] = (asArray(current) ?? []).map((item) => projectSlice(field.fields, item));
    else if (field.kind === "photo") projected[field.key] = typeof current === "string" && current ? current : null;
    else if (field.kind === "strings") projected[field.key] = stringList(current) ?? [];
    else projected[field.key] = asString(current);
  }
  return projected;
}
