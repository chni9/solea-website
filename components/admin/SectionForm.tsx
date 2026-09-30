"use client";

import {useActionState, useState} from "react";
import Link from "next/link";
import type {FieldSchema} from "@/lib/admin/schema";
import {saveSlice, type FormState} from "@/lib/admin/actions";
import {adminButton, adminQuiet} from "./styles";

export type PhotoChoice = {id: string; src: string; label: string};

const fieldClass =
  "mt-2 w-full rounded-md border border-line bg-white px-4 py-3 text-lg text-ink outline-none";

export function SectionForm({
  target,
  extra,
  title,
  hint,
  schema,
  fr,
  en,
  photos,
  savedAt,
  view,
  banner,
  back,
}: {
  target: string;
  extra?: string;
  title: string;
  hint: string;
  schema: readonly FieldSchema[];
  fr: object;
  en: object;
  photos: PhotoChoice[];
  savedAt: string;
  view: {fr: string; en: string};
  banner?: string;
  back: {href: string; label?: string};
}) {
  const [state, action, pending] = useActionState(saveSlice, {} as FormState);
  const stamp = `${savedAt}:${state.savedAt ?? ""}`;

  return (
    <form action={action} className="mx-auto w-full max-w-[1100px] px-5 pt-10 pb-28">
      <input type="hidden" name="target" value={target} />
      {extra ? <input type="hidden" name="extra" value={extra} /> : null}
      <Link href={back.href} className="inline-flex min-h-11 items-center font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-sage">
        {back.label ?? "Retour"}
      </Link>
      <p className="mt-6 font-label text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-muted">Contenu</p>
      <h1 className="mt-3 font-display text-5xl text-sage">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg">{hint}</p>
      {banner || state.savedAt ? (
        <p className="mt-6 rounded-md border border-sage-soft bg-sage-mist px-4 py-3 text-lg">C&apos;est en ligne.</p>
      ) : null}
      {state.error ? (
        <p className="mt-6 rounded-md border border-clay bg-sand px-4 py-3 text-lg">{state.error}</p>
      ) : null}
      {state.warnings && state.warnings.length > 0 ? (
        <div className="mt-6 rounded-md border border-line bg-sand px-4 py-3 text-lg">
          <p>Certains textes sont vides. La page affichera un trou à ces endroits.</p>
          <ul className="mt-2 list-disc pl-5">
            {state.warnings.slice(0, 8).map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <Editor key={stamp} schema={schema} initialFr={fr as Record<string, unknown>} initialEn={en as Record<string, unknown>} photos={photos} />
      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-cream/95 px-5 py-4">
        <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center gap-3">
          <button className={adminButton} type="submit" disabled={pending}>
            {pending ? "Enregistrement..." : "Enregistrer"}
          </button>
          <a className={adminQuiet} href={view.fr} target="_blank" rel="noreferrer">
            Voir en français
          </a>
          <a className={adminQuiet} href={view.en} target="_blank" rel="noreferrer">
            Voir en anglais
          </a>
        </div>
      </div>
    </form>
  );
}

function Editor({
  schema,
  initialFr,
  initialEn,
  photos,
}: {
  schema: readonly FieldSchema[];
  initialFr: Record<string, unknown>;
  initialEn: Record<string, unknown>;
  photos: PhotoChoice[];
}) {
  const [fr, setFr] = useState(initialFr);
  const [en, setEn] = useState(initialEn);

  const update = (locale: "fr" | "en" | "both", path: string, value: unknown) => {
    if (locale === "fr" || locale === "both") setFr((current) => updatePath(current, path, value));
    if (locale === "en" || locale === "both") setEn((current) => updatePath(current, path, value));
  };

  return (
    <div className="mt-10 grid gap-10">
      <input type="hidden" name="fr" value={JSON.stringify(fr)} />
      <input type="hidden" name="en" value={JSON.stringify(en)} />
      <Fields schema={schema} fr={fr} en={en} photos={photos} update={update} path="" />
    </div>
  );
}

function Fields({
  schema,
  fr,
  en,
  photos,
  update,
  path,
}: {
  schema: readonly FieldSchema[];
  fr: unknown;
  en: unknown;
  photos: PhotoChoice[];
  update: (locale: "fr" | "en" | "both", path: string, value: unknown) => void;
  path: string;
}) {
  const left = record(fr);
  const right = record(en);

  return (
    <>
      {schema.map((field) => {
        const nextPath = path ? `${path}.${field.key}` : field.key;
        if (field.kind === "object") {
          return (
            <section key={nextPath} className="grid gap-6">
              <h2 className="font-display text-3xl text-sage">{field.title}</h2>
              <Fields
                schema={field.fields}
                fr={left[field.key]}
                en={right[field.key]}
                photos={photos}
                update={update}
                path={nextPath}
              />
            </section>
          );
        }
        if (field.kind === "text") {
          return (
            <TextPair
              key={nextPath}
              label={field.label}
              help={field.help}
              required={field.required}
              long={field.long}
              compact={path !== ""}
              french={stringValue(left[field.key])}
              english={stringValue(right[field.key])}
              onFrench={(value) => update("fr", nextPath, value)}
              onEnglish={(value) => update("en", nextPath, value)}
            />
          );
        }
        if (field.kind === "slug") {
          return (
            <label key={nextPath} className="grid gap-2">
              <span className="font-display text-3xl text-sage">{field.label}</span>
              <span className="text-lg text-muted">{field.help}</span>
              <span className="mt-2 flex min-h-11 items-center rounded-md border border-line bg-white px-4 text-lg">
                <span className="text-muted">/poles/</span>
                <input
                  className="min-h-11 w-full bg-transparent py-3 outline-none"
                  value={stringValue(left[field.key])}
                  onChange={(event) => update("both", nextPath, event.target.value)}
                />
              </span>
            </label>
          );
        }
        if (field.kind === "photo") {
          return (
            <PhotoField
              key={nextPath}
              label={field.label}
              path={nextPath}
              photoId={stringValue(left[field.key])}
              photos={photos}
              onChange={(value) => update("both", nextPath, value || null)}
            />
          );
        }
        if (field.kind === "strings") {
          const french = stringArray(left[field.key]);
          const english = stringArray(right[field.key]);
          return (
            <section key={nextPath} className="grid gap-4">
              <h2 className="font-display text-3xl text-sage">{field.label}</h2>
              {french.map((item, index) => (
                <article key={`${nextPath}.${index}`} className="rounded-md border border-line bg-sand p-4">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className="mr-auto font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
                      {field.item} {index + 1}
                    </span>
                    <OrderButtons
                      index={index}
                      total={french.length}
                      onMove={(direction) => moveList(update, nextPath, french, english, index, direction)}
                      onRemove={() => removeAt(update, nextPath, french, english, index)}
                      name={item.trim() || `${field.item} ${index + 1}`}
                    />
                  </div>
                    <TextPair
                    label={field.item}
                    compact
                    french={item}
                    english={english[index] ?? ""}
                    onFrench={(value) => update("fr", `${nextPath}.${index}`, value)}
                    onEnglish={(value) => update("en", `${nextPath}.${index}`, value)}
                  />
                </article>
              ))}
              <button
                className={adminQuiet}
                type="button"
                onClick={() => {
                  update("fr", nextPath, [...french, ""]);
                  update("en", nextPath, [...english, ""]);
                }}
              >
                Ajouter
              </button>
            </section>
          );
        }
        const french = objectArray(left[field.key]);
        const english = objectArray(right[field.key]);
        return (
          <section key={nextPath} className="grid gap-4">
            <h2 className="font-display text-3xl text-sage">{field.label}</h2>
            {french.map((item, index) => (
              <article key={`${nextPath}.${index}`} className="grid gap-6 rounded-md border border-line bg-white p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="mr-auto font-display text-2xl text-sage">
                    {itemTitle(item, field) || `${field.item} ${index + 1}`}
                  </h3>
                  <OrderButtons
                    index={index}
                    total={french.length}
                    onMove={(direction) => moveList(update, nextPath, french, english, index, direction)}
                    onRemove={() => removeAt(update, nextPath, french, english, index)}
                    name={itemTitle(item, field) || `${field.item} ${index + 1}`}
                  />
                </div>
                <Fields
                  schema={field.fields}
                  fr={item}
                  en={english[index] ?? {}}
                  photos={photos}
                  update={update}
                  path={`${nextPath}.${index}`}
                />
              </article>
            ))}
            <button
              className={adminQuiet}
              type="button"
              onClick={() => {
                update("fr", nextPath, [...french, structuredClone(field.blank)]);
                update("en", nextPath, [...english, structuredClone(field.blank)]);
              }}
            >
              Ajouter
            </button>
          </section>
        );
      })}
    </>
  );
}

function TextPair({
  label,
  help,
  required,
  long,
  compact,
  french,
  english,
  onFrench,
  onEnglish,
}: {
  label: string;
  help?: string;
  required?: boolean;
  long?: boolean;
  compact?: boolean;
  french: string;
  english: string;
  onFrench: (value: string) => void;
  onEnglish: (value: string) => void;
}) {
  const Input = long ? "textarea" : "input";
  return (
    <fieldset className="grid gap-3">
      <legend className={compact ? "font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted" : "font-display text-3xl text-sage"}>
        {label}
        {required ? <span className="ml-3 font-label text-sm font-semibold uppercase tracking-[0.12em] text-muted">Nécessaire</span> : null}
      </legend>
      {help ? <p className="text-lg text-muted">{help}</p> : null}
      <div className="grid gap-4 min-[900px]:grid-cols-2">
        <LocaleField label="Français" value={french} Input={Input} onChange={onFrench} />
        <LocaleField label="Anglais" value={english} Input={Input} onChange={onEnglish} />
      </div>
    </fieldset>
  );
}

function LocaleField({
  label,
  value,
  Input,
  onChange,
}: {
  label: string;
  value: string;
  Input: "input" | "textarea";
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <Input
        className={`${fieldClass} ${value.trim() ? "" : "border-clay"} ${Input === "textarea" ? "min-h-32" : "min-h-11"}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value.trim() ? null : <span className="mt-2 block text-base text-clay-deep">Ce texte est vide.</span>}
    </label>
  );
}

function PhotoField({
  label,
  path,
  photoId,
  photos,
  onChange,
}: {
  label: string;
  path: string;
  photoId: string;
  photos: PhotoChoice[];
  onChange: (value: string) => void;
}) {
  const current = photos.find((photo) => photo.id === photoId);
  return (
    <fieldset className="grid gap-3">
      <legend className="font-display text-3xl text-sage">{label}</legend>
      <div className="grid items-start gap-4 min-[900px]:grid-cols-[16rem_1fr]">
        {current ? (
          // The album route serves the file. next/image cannot read that folder.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current.src} alt="" className="aspect-[4/3] w-full rounded-md object-cover" />
        ) : (
          <div className="aspect-[4/3] rounded-md bg-[linear-gradient(165deg,#7e9a80_0%,#42594a_78%)]" />
        )}
        <div className="grid gap-3">
          <label className="block">
            <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
              Choisir dans l&apos;album
            </span>
            <select
              className={fieldClass}
              value={photoId}
              onChange={(event) => onChange(event.target.value)}
            >
              <option value="">Aucune photo</option>
              {photos.map((photo) => (
                <option key={photo.id} value={photo.id}>
                  {photo.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
              Envoyer une nouvelle photo
            </span>
            <input className={`${fieldClass} bg-white`} type="file" name={`upload:${path}`} accept="image/jpeg,image/png,image/webp" />
            <span className="mt-2 block text-base text-muted">Le fichier envoyé remplace le choix dans l&apos;album.</span>
          </label>
          {photoId ? (
            <button className={adminQuiet} type="button" onClick={() => onChange("")}>
              Retirer la photo de ce bloc
            </button>
          ) : null}
        </div>
      </div>
    </fieldset>
  );
}

function OrderButtons({
  index,
  total,
  onMove,
  onRemove,
  name,
}: {
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  name: string;
}) {
  const [confirming, setConfirming] = useState(false);
  if (confirming) {
    return (
      <div className="grid gap-2">
        <p className="text-base">Retirer {name} ? La page française et la page anglaise perdent cet élément.</p>
        <div className="flex flex-wrap gap-2">
          <button className={adminButton} type="button" onClick={onRemove}>
            Retirer
          </button>
          <button className={adminQuiet} type="button" onClick={() => setConfirming(false)}>
            Annuler
          </button>
        </div>
      </div>
    );
  }
  return (
    <>
      <button className={adminQuiet} type="button" disabled={index === 0} onClick={() => onMove(-1)}>
        Monter
      </button>
      <button className={adminQuiet} type="button" disabled={index === total - 1} onClick={() => onMove(1)}>
        Descendre
      </button>
      <button className={adminQuiet} type="button" onClick={() => setConfirming(true)}>
        Retirer
      </button>
    </>
  );
}

function moveList(
  update: (locale: "fr" | "en" | "both", path: string, value: unknown) => void,
  path: string,
  french: unknown[],
  english: unknown[],
  index: number,
  direction: -1 | 1,
) {
  update("fr", path, swap(french, index, index + direction));
  update("en", path, swap(english, index, index + direction));
}

function removeAt(
  update: (locale: "fr" | "en" | "both", path: string, value: unknown) => void,
  path: string,
  french: unknown[],
  english: unknown[],
  index: number,
) {
  update("fr", path, french.filter((_, item) => item !== index));
  update("en", path, english.filter((_, item) => item !== index));
}

function swap<T>(items: T[], from: number, to: number) {
  const next = items.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function updatePath(root: Record<string, unknown>, path: string, value: unknown) {
  const next = structuredClone(root);
  const parts = path.split(".");
  let cursor: unknown = next;
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (Array.isArray(cursor)) cursor = cursor[Number(parts[index])];
    else if (cursor && typeof cursor === "object") cursor = (cursor as Record<string, unknown>)[parts[index]];
  }
  const last = parts[parts.length - 1];
  if (Array.isArray(cursor)) cursor[Number(last)] = value;
  else if (cursor && typeof cursor === "object") (cursor as Record<string, unknown>)[last] = value;
  return next;
}

function record(value: unknown) {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function stringArray(value: unknown) {
  return Array.isArray(value) ? value.map((item) => (typeof item === "string" ? item : "")) : [];
}

function objectArray(value: unknown) {
  return Array.isArray(value)
    ? value.map((item) => (typeof item === "object" && item !== null && !Array.isArray(item) ? (item as Record<string, unknown>) : {}))
    : [];
}

function itemTitle(item: Record<string, unknown>, field: Extract<FieldSchema, {kind: "list"}>) {
  const named = field.fields.find((entry) => entry.kind === "text" && (entry.key === "title" || entry.key === "name" || entry.key === "label" || entry.key === "caption"));
  if (!named || named.kind !== "text") return "";
  const value = item[named.key];
  return typeof value === "string" ? value.trim() : "";
}
