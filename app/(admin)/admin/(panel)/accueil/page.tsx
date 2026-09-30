import Link from "next/link";
import {Unavailable} from "@/components/site/Unavailable";
import {adminCard} from "@/components/admin/styles";
import {homeSections} from "@/lib/admin/schema";
import {readBoth} from "@/lib/content/load";

export default async function HomeSectionsPage() {
  const data = await readBoth();
  if (!data) return <Unavailable />;

  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <Link href="/admin" className="inline-flex min-h-11 items-center font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-sage">
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-sage">Page d&apos;accueil</h1>
      <p className="mt-4 text-lg">Les blocs suivent l&apos;ordre de la page. Cet ordre ne se change pas ici.</p>
      <ul className="mt-10 grid gap-4">
        {homeSections.map((section) => (
          <li key={section.id}>
            <Link href={`/admin/accueil/${section.id}`} className={adminCard}>
              <span className="font-display text-3xl text-sage">{section.title}</span>
              <span className="mt-2 text-lg text-muted">{section.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
