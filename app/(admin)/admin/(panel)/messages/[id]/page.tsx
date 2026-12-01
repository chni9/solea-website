import type {ReactNode} from "react";
import Link from "next/link";
import {notFound} from "next/navigation";
import {getMessage, markMessageRead} from "@/lib/contact/store";
import {aboutLabel, formatWhen} from "@/lib/contact/labels";

type PageProps = {params: Promise<{id: string}>};

export default async function MessagePage({params}: PageProps) {
  const {id} = await params;
  const message = await getMessage(id);
  if (!message) notFound();
  const unread = message.readAt === null;
  if (unread) await markMessageRead(id);

  return (
    <main className="mx-auto w-full max-w-[760px] px-5 py-12">
      <Link
        href="/admin/messages"
        className="inline-flex min-h-11 items-center label text-brand"
      >
        Messages
      </Link>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-5xl text-brand">{message.name}</h1>
        {unread ? (
          <span className="rounded-full bg-clay px-3 py-1 label text-white">
            Nouveau
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-lg text-muted">{formatWhen(message.createdAt)}</p>
      <dl className="mt-10 grid gap-6 rounded-md border border-line bg-white px-6 py-8">
        <Item label="E-mail">
          <a className="text-brand hover:text-brand-deep" href={`mailto:${message.email}`}>
            {message.email}
          </a>
        </Item>
        <Item label="Téléphone">
          <a className="text-brand hover:text-brand-deep" href={`tel:${message.phone}`}>
            {message.phone}
          </a>
        </Item>
        <Item label="Cette demande concerne">{aboutLabel(message.about)}</Item>
        <Item label="Message">{message.message || "Aucun message."}</Item>
      </dl>
    </main>
  );
}

function Item({label, children}: {label: string; children: ReactNode}) {
  return (
    <div>
      <dt className="label text-muted">{label}</dt>
      <dd className="mt-2 text-lg whitespace-pre-wrap">{children}</dd>
    </div>
  );
}
