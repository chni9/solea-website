import Link from "next/link";
import type {ReactNode} from "react";
import {logout} from "@/lib/admin/actions";
import {requireSession} from "@/lib/auth/session";
import {countUnread} from "@/lib/contact/store";
import {adminQuiet} from "@/components/admin/styles";

export default async function PanelLayout({children}: {children: ReactNode}) {
  await requireSession();
  const unread = await countUnread();

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-ivory">
        <div className="mx-auto flex h-[4.5rem] w-full max-w-[1100px] items-center justify-between gap-4 px-5">
          <Link href="/admin" className="font-display text-3xl text-brand">
            Soléa
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/messages"
              className={
                unread > 0
                  ? "inline-flex min-h-11 items-center gap-2 rounded-md bg-clay px-4 label text-white"
                  : adminQuiet
              }
            >
              {unread > 0 ? (
                <>
                  <span className="size-2.5 rounded-full bg-white" aria-hidden="true" />
                  {unread === 1 ? "1 nouveau message" : `${unread} nouveaux messages`}
                </>
              ) : (
                "Messages"
              )}
            </Link>
            <form action={logout}>
              <button className={adminQuiet} type="submit">
                Quitter
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
