"use client";

import {useActionState, useState} from "react";
import Link from "next/link";
import {addAlbumPhoto, removeAlbumPhoto, replaceAlbumPhoto, type FormState} from "@/lib/admin/actions";
import {adminButton, adminQuiet} from "./styles";

export type AlbumPhoto = {id: string; src: string; places: string[]};

export function Album({photos}: {photos: AlbumPhoto[]}) {
  const [state, action, pending] = useActionState(addAlbumPhoto, {} as FormState);

  return (
    <div className="grid gap-8">
      <form action={action} className="rounded-md border border-line bg-white p-5">
        <h2 className="font-display text-3xl text-sage">Ajouter une photo</h2>
        <p className="mt-2 text-lg">Elle entre dans l&apos;album. Elle n&apos;apparaît sur une page que lorsque vous la placez sur un bloc.</p>
        <input className="mt-4 block w-full text-lg" type="file" name="file" accept="image/jpeg,image/png,image/webp" />
        {state.error ? <p className="mt-3 text-lg text-clay-deep">{state.error}</p> : null}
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
  const [confirming, setConfirming] = useState(false);
  const places = photo.places.length > 0 ? photo.places.join(", ") : "Pas encore utilisée";

  return (
    <article className="grid gap-4 rounded-md border border-line bg-white p-5 min-[900px]:grid-cols-[18rem_1fr]">
      {/* Album files are served by the media route, outside the public folder. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} alt="" className="aspect-[4/3] w-full rounded-md object-cover" />
      <div>
        <p className="text-lg">{places}</p>
        <form action={action} className="mt-4 grid gap-3">
          <input type="hidden" name="id" value={photo.id} />
          <label className="grid gap-2">
            <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
              Remplacer le fichier
            </span>
            <input className="text-lg" type="file" name="file" accept="image/jpeg,image/png,image/webp" />
          </label>
          <p className="text-base text-muted">Le remplacement change la photo partout où elle est déjà utilisée. Les légendes restent en place.</p>
          {state.error ? <p className="text-lg text-clay-deep">{state.error}</p> : null}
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
