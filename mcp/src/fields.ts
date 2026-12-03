import {z} from "zod";
import type {FieldSchema} from "../../lib/admin/schema.js";

const photoId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const photoIdSchema = z.string().regex(photoId, "Identifiant de photo attendu (list_photos).");

function label(field: Extract<FieldSchema, {label: string}>) {
  return "help" in field && field.help ? `${field.label}. ${field.help}` : field.label;
}

type Locale = "fr" | "en";

// The site keeps one slug and one photo per item for both languages, read from the French side.
function sharedField(field: FieldSchema) {
  return field.kind === "slug" || field.kind === "photo";
}

function fieldType(field: FieldSchema, locale: Locale): z.ZodType {
  switch (field.kind) {
    case "text":
    case "slug":
      return z.string().describe(label(field));
    case "photo":
      return photoIdSchema
        .nullable()
        .describe(`${field.label} : identifiant d'une photo de l'album (list_photos), ou null pour l'enlever. Vaut pour les deux langues.`);
    case "strings":
      return z.array(z.string()).describe(`${field.label} : liste complète, elle remplace l'ancienne.`);
    case "list":
      return z
        .array(z.strictObject(shape(field.fields, locale)))
        .describe(
          `${field.label} : liste complète d'éléments « ${field.item} », elle remplace l'ancienne. Envoyez chaque élément avec tous ses champs.`,
        );
    case "object":
      return z.strictObject(shape(field.fields, locale)).partial().describe(`${field.title} : seuls les champs envoyés changent.`);
  }
}

function shape(fields: FieldSchema[], locale: Locale) {
  const kept = locale === "fr" ? fields : fields.filter((field) => !sharedField(field));
  return Object.fromEntries(kept.map((field) => [field.key, fieldType(field, locale)]));
}

export function localeInputs(fields: FieldSchema[]) {
  const input = (locale: Locale, name: string, note: string) =>
    z
      .strictObject(shape(fields, locale))
      .partial()
      .optional()
      .describe(`Champs à changer en ${name}. Les champs absents restent tels quels.${note}`);
  return {
    fr: input("fr", "français", " Les adresses (slug) et les photos se règlent ici, pour les deux langues."),
    en: input("en", "anglais", ""),
  };
}
