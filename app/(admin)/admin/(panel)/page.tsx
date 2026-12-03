import Link from "next/link";
import {adminCard} from "@/components/admin/styles";
import {countUnread} from "@/lib/contact/store";

const entries = [
  {href: "/admin/accueil", title: "Page d'accueil", hint: "Les blocs de la page d'accueil, dans l'ordre du site."},
  {href: "/admin/programme", title: "Programme 12 jours", hint: "Les textes de la page et les journées."},
  {href: "/admin/poles", title: "Les pôles", hint: "Chaque fiche, et les textes communs."},
  {href: "/admin/textes", title: "Menu, pied de page et formulaire", hint: "Les textes présents sur toutes les pages."},
  {href: "/admin/photos", title: "Photos", hint: "L'album des photos du site."},
  {href: "/admin/assistant", title: "Assistant IA", hint: "Connecter Claude pour modifier le site en conversation."},
  {href: "/admin/mot-de-passe", title: "Mot de passe", hint: "Changer le mot de passe d'entrée."},
];

export default async function AdminHome() {
  const unread = await countUnread();

  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <h1 className="font-display text-5xl text-brand">Contenu du site</h1>
      <p className="mt-4 max-w-2xl text-lg">
        Choisissez une page. Le français est à gauche, l&apos;anglais à droite. Enregistrer met le site à jour.
      </p>
      <ul className="mt-10 grid gap-4">
        <li>
          <Link href="/admin/messages" className={unread > 0 ? `${adminCard} border-clay` : adminCard}>
            <span className="flex items-center gap-3">
              {unread > 0 ? <span className="size-3 rounded-full bg-clay" aria-hidden="true" /> : null}
              <span className="font-display text-3xl text-brand">Messages</span>
            </span>
            <span className="mt-2 text-lg text-muted">
              {unread > 0
                ? unread === 1
                  ? "1 nouveau message à lire."
                  : `${unread} nouveaux messages à lire.`
                : "Les demandes envoyées depuis le formulaire."}
            </span>
          </Link>
        </li>
        {entries.map((entry) => (
          <li key={entry.href}>
            <Link href={entry.href} className={adminCard}>
              <span className="font-display text-3xl text-brand">{entry.title}</span>
              <span className="mt-2 text-lg text-muted">{entry.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
