import Link from "next/link";
import type {ReactNode} from "react";
import {logout} from "@/lib/admin/actions";
import {requireSession} from "@/lib/auth/session";
import {adminQuiet} from "@/components/admin/styles";

export default async function PanelLayout({children}: {children: ReactNode}) {
  await requireSession();

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-cream">
        <div className="mx-auto flex h-[4.5rem] w-full max-w-[1100px] items-center justify-between gap-4 px-5">
          <Link href="/admin" className="font-display text-3xl text-sage">
            Soléa
          </Link>
          <form action={logout}>
            <button className={adminQuiet} type="submit">
              Quitter
            </button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}
