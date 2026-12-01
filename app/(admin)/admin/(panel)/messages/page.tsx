import Link from "next/link";
import {adminCard} from "@/components/admin/styles";
import {listMessages} from "@/lib/contact/store";
import {aboutLabel, formatWhen} from "@/lib/contact/labels";

export default async function MessagesPage() {
  const messages = await listMessages();
  const unread = messages.filter((message) => !message.readAt).length;

  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <Link
        href="/admin"
        className="inline-flex min-h-11 items-center label text-brand"
      >
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-brand">Messages</h1>
      <p className="mt-4 max-w-2xl text-lg">
        {unread > 0
          ? unread === 1
            ? "1 nouveau message."
            : `${unread} nouveaux messages.`
          : "Les demandes envoyées depuis le formulaire du site."}
      </p>
      {messages.length === 0 ? (
        <p className="mt-10 rounded-md border border-line bg-white px-6 py-8 text-lg">Aucun message pour le moment.</p>
      ) : (
        <ul className="mt-10 grid gap-4">
          {messages.map((message) => (
            <li key={message.id}>
              <Link href={`/admin/messages/${message.id}`} className={adminCard}>
                <span className="flex items-center gap-3">
                  {message.readAt ? null : (
                    <span className="size-3 shrink-0 rounded-full bg-clay" aria-hidden="true" />
                  )}
                  <span className="font-display text-3xl text-brand">{message.name}</span>
                  {message.readAt ? null : (
                    <span className="label text-clay">
                      Nouveau
                    </span>
                  )}
                </span>
                <span className="mt-2 text-lg text-muted">
                  {formatWhen(message.createdAt)} · {aboutLabel(message.about)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
