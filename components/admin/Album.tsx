"use client";

import {useActionState, useState, type MouseEvent} from "react";
import Link from "next/link";
import {
  addAlbumPhoto,
  removeAlbumPhoto,
  replaceAlbumPhoto,
  saveAlbumPhotoDetails,
  type FormState,
} from "@/lib/admin/actions";
import {adminButton, adminQuiet} from "./styles";

export type AlbumPhoto = {
  id: string;
  src: string;
  places: string[];
  altFr: string;
  altEn: string;
  focusX: number;
  focusY: number;
};

const field = "w-full rounded-md border border-field bg-white px-4 py-3 text-lg";

export function Album({photos}: {photos: AlbumPhoto[]}) {
  const [state, action, pending] = useActionState(addAlbumPhoto, {} as FormState);

  return (
    <div className="grid gap-8">
      <form action={action} className="rounded-md border border-line bg-white p-5">
        <h2 className="font-display text-3xl text-brand">Ajouter une photo</h2>
        <p className="mt-2 text-lg">Elle entre dans l&apos;album. Elle n&apos;apparaît sur une page que lorsque vous la placez sur un bloc.</p>
        <input className="mt-4 block w-full text-lg" type="file" name="file" accept="image/jpeg,image/png,image/webp" />
        {state.error ? <p className="mt-3 text-lg text-clay">{state.error}</p> : null}
        {state.notice ? <p className="mt-3 text-lg">{state.notice}</p> : null}
        <button className={`${adminButton} mt-4`} type="submit" disabled={pending}>
          Ajouter
        </button>
      </form>
      <ul className="grid gap-6">
        {photos.map((photo) => (
          <li key={photo.id}>
            <PhotoCard photo={photo} />
          </li>
        ))}
      </ul>
      {photos.length === 0 ? <p className="text-lg">L&apos;album est vide.</p> : null}
      <Link href="/admin" className="sr-only">
        Retour
      </Link>
    </div>
  );
}

function PhotoCard({photo}: {photo: AlbumPhoto}) {
  const [state, action, pending] = useActionState(replaceAlbumPhoto, {} as FormState);
  const [details, saveDetails, saving] = useActionState(saveAlbumPhotoDetails, {} as FormState);
  const [confirming, setConfirming] = useState(false);
  const [focus, setFocus] = useState({x: photo.focusX, y: photo.focusY});
  const places = photo.places.length > 0 ? photo.places.join(", ") : "Pas encore utilisée";
  const position = `${focus.x}% ${focus.y}%`;

  function pick(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const percent = (value: number) => Math.min(100, Math.max(0, Math.round(value * 100)));
    setFocus({
      x: percent((event.clientX - box.left) / box.width),
      y: percent((event.clientY - box.top) / box.height),
    });
  }

  return (
    <article className="grid gap-6 rounded-md border border-line bg-white p-5 min-[900px]:grid-cols-[20rem_1fr]">
      <div>
        <button
          type="button"
          onClick={pick}
          className="relative block w-full cursor-crosshair overflow-hidden rounded-md"
          aria-label="Choisir le point focal en cliquant sur la photo"
        >
          {/* Album files are served by the media route, outside the public folder. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt="" className="block h-auto w-full" />
          <span
            aria-hidden="true"
            className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-clay/60 shadow-md"
            style={{left: `${focus.x}%`, top: `${focus.y}%`}}
          />
        </button>
        <p className="mt-3 text-base text-muted">Cliquez sur la photo à l&apos;endroit qui doit toujours rester visible, par exemple un visage.</p>
        <div className="mt-4 flex items-end gap-4" aria-hidden="true">
          <Preview src={photo.src} position={position} shape="aspect-[4/5] w-20 rounded-md" label="Carte" />
          <Preview src={photo.src} position={position} shape="aspect-square w-20 rounded-full" label="Portrait" />
          <Preview src={photo.src} position={position} shape="aspect-[16/9] w-28 rounded-md" label="Bandeau" />
        </div>
      </div>
      <div>
        <p className="text-lg">{places}</p>
        <form action={saveDetails} className="mt-4 grid gap-4">
          <input type="hidden" name="id" value={photo.id} />
          <label className="grid gap-2">
            <span className="text-lg font-semibold">Texte alternatif en français</span>
            <textarea className={field} name="altFr" rows={2} defaultValue={photo.altFr} />
          </label>
          <label className="grid gap-2">
            <span className="text-lg font-semibold">Texte alternatif en anglais</span>
            <textarea className={field} name="altEn" rows={2} defaultValue={photo.altEn} />
          </label>
          <p className="text-base text-muted">
            Une phrase qui décrit ce que montre la photo. Elle est lue aux personnes qui ne voient pas l&apos;image.
          </p>
          <fieldset className="grid gap-3">
            <legend className="text-lg font-semibold">Point focal</legend>
            <label className="grid gap-1 text-base">
              Horizontal : {focus.x} %
              <input
                type="range"
                name="focusX"
                min={0}
                max={100}
                value={focus.x}
                onChange={(event) => setFocus({...focus, x: Number(event.target.value)})}
              />
            </label>
            <label className="grid gap-1 text-base">
              Vertical : {focus.y} %
              <input
                type="range"
                name="focusY"
                min={0}
                max={100}
                value={focus.y}
                onChange={(event) => setFocus({...focus, y: Number(event.target.value)})}
              />
            </label>
          </fieldset>
          {details.error ? <p className="text-lg text-clay">{details.error}</p> : null}
          {details.notice ? <p className="text-lg">{details.notice}</p> : null}
          <button className={adminButton} type="submit" disabled={saving}>
            Enregistrer le texte et le cadrage
          </button>
        </form>
        <form action={action} className="mt-8 grid gap-3 border-t border-line pt-6">
          <input type="hidden" name="id" value={photo.id} />
          <label className="grid gap-2">
            <span className="label text-muted">
              Remplacer le fichier
            </span>
            <input className="text-lg" type="file" name="file" accept="image/jpeg,image/png,image/webp" />
          </label>
          <p className="text-base text-muted">Le remplacement change la photo partout où elle est déjà utilisée. Les légendes restent en place.</p>
          {state.error ? <p className="text-lg text-clay">{state.error}</p> : null}
          {state.notice ? <p className="text-lg">{state.notice}</p> : null}
          <button className={adminButton} type="submit" disabled={pending}>
            Remplacer
          </button>
        </form>
        <form action={removeAlbumPhoto} className={confirming ? "mt-4 grid gap-2" : "hidden"}>
          <input type="hidden" name="id" value={photo.id} />
          <p className="text-lg">
            {photo.places.length > 0
              ? `Cette photo est sur : ${places}. Si vous la supprimez, ces endroits reviendront au cadre vide.`
              : "Supprimer cette photo de l'album ?"}
          </p>
          <div className="flex flex-wrap gap-2">
            <button className={adminButton} type="submit">
              Supprimer
            </button>
            <button className={adminQuiet} type="button" onClick={() => setConfirming(false)}>
              Annuler
            </button>
          </div>
        </form>
        {confirming ? null : (
          <button className={`${adminQuiet} mt-4`} type="button" onClick={() => setConfirming(true)}>
            Supprimer
          </button>
        )}
      </div>
    </article>
  );
}

function Preview({src, position, shape, label}: {src: string; position: string; shape: string; label: string}) {
  return (
    <figure>
      <div className={`relative overflow-hidden ${shape}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="photo-tone absolute inset-0 size-full object-cover" style={{objectPosition: position}} />
      </div>
      <figcaption className="mt-1 text-sm text-muted">{label}</figcaption>
    </figure>
  );
}
