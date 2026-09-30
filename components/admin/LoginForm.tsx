"use client";

import {useActionState} from "react";
import {login, type FormState} from "@/lib/admin/actions";
import {adminButton} from "@/components/admin/styles";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {} as FormState);

  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-2">
        <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">Mot de passe</span>
        <input
          className="min-h-11 rounded-md border border-line bg-white px-4 py-3 text-lg"
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      {state.error ? <p className="text-lg text-clay-deep">{state.error}</p> : null}
      <button className={adminButton} type="submit" disabled={pending}>
        Entrer
      </button>
    </form>
  );
}
