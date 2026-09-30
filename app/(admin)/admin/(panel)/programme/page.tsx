import Link from "next/link";
import {adminCard} from "@/components/admin/styles";

const entries = [
  {href: "/admin/programme/textes", title: "Textes de la page", hint: "Le titre, l'introduction et le titre de l'onglet."},
  {href: "/admin/programme/jours", title: "Les journées", hint: "Ajouter, retirer ou modifier un jour."},
];

export default function ProgrammeMenu() {
  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <Link href="/admin" className="inline-flex min-h-11 items-center font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-sage">
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-sage">Programme 12 jours</h1>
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
