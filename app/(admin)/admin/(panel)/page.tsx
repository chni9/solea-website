import Link from "next/link";
import {adminCard} from "@/components/admin/styles";

const entries = [
  {href: "/admin/accueil", title: "Page d'accueil", hint: "Les blocs de la page d'accueil, dans l'ordre du site."},
  {href: "/admin/programme", title: "Programme 12 jours", hint: "Les textes de la page et les journées."},
  {href: "/admin/poles", title: "Les pôles", hint: "Chaque fiche, et les textes communs."},
  {href: "/admin/textes", title: "Menu, pied de page et formulaire", hint: "Les textes présents sur toutes les pages."},
  {href: "/admin/photos", title: "Photos", hint: "L'album des photos du site."},
  {href: "/admin/mot-de-passe", title: "Mot de passe", hint: "Changer le mot de passe d'entrée."},
];

export default function AdminHome() {
  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <h1 className="font-display text-5xl text-sage">Contenu du site</h1>
      <p className="mt-4 max-w-2xl text-lg">
        Choisissez une page. Le français est à gauche, l&apos;anglais à droite. Enregistrer met le site à jour.
      </p>
      <ul className="mt-10 grid gap-4">
        {entries.map((entry) => (
          <li key={entry.href}>
            <Link href={entry.href} className={adminCard}>
              <span className="font-display text-3xl text-sage">{entry.title}</span>
              <span className="mt-2 text-lg text-muted">{entry.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
