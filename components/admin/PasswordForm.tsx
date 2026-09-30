"use client";

import {useActionState} from "react";
import Link from "next/link";
import {changePassword, type FormState} from "@/lib/admin/actions";
import {adminButton} from "./styles";

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {} as FormState);

  return (
    <main className="mx-auto w-full max-w-[560px] px-5 py-12">
      <Link href="/admin" className="inline-flex min-h-11 items-center font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-sage">
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-sage">Mot de passe</h1>
      <p className="mt-4 text-lg">Le nouveau mot de passe remplace l&apos;ancien pour toutes les personnes qui entrent ici.</p>
      <form action={action} className="mt-8 grid gap-4">
        <Field label="Mot de passe actuel" name="current" />
        <Field label="Nouveau mot de passe" name="next" />
        <Field label="Confirmer le nouveau mot de passe" name="confirm" />
        {state.error ? <p className="text-lg text-clay-deep">{state.error}</p> : null}
        {state.notice ? <p className="rounded-md border border-sage-soft bg-sage-mist px-4 py-3 text-lg">{state.notice}</p> : null}
        <button className={adminButton} type="submit" disabled={pending}>
          Enregistrer
        </button>
      </form>
    </main>
  );
}

function Field({label, name}: {label: string; name: string}) {
  return (
    <label className="grid gap-2">
      <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <input className="min-h-11 rounded-md border border-line bg-white px-4 py-3 text-lg" type="password" name={name} autoComplete="off" />
    </label>
  );
}
