import Link from "next/link";
import {Unavailable} from "@/components/site/Unavailable";
import {adminCard, adminQuiet} from "@/components/admin/styles";
import {homeBlockSections, homeSection} from "@/lib/admin/schema";
import {moveBlock, toggleBlock} from "@/lib/admin/actions";
import {readBoth} from "@/lib/content/load";

type PageProps = {searchParams: Promise<{erreur?: string}>};

export default async function HomeSectionsPage({searchParams}: PageProps) {
  const query = await searchParams;
  const data = await readBoth();
  if (!data) return <Unavailable />;
  const blocks = data.fr.blocks;
  const hero = homeSection("hero");
  const meta = homeSection("meta");

  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <Link href="/admin" className="inline-flex min-h-11 items-center label text-brand">
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-brand">Page d&apos;accueil</h1>
      <p className="mt-4 text-lg">
        Les blocs apparaissent dans cet ordre sur le site. Les flèches changent l&apos;ordre. Un bloc masqué reste
        enregistré et revient tel quel quand vous l&apos;affichez.
      </p>
      {query.erreur ? (
        <p className="mt-6 rounded-md border border-clay bg-sand px-4 py-3 text-lg">
          L&apos;enregistrement n&apos;a pas abouti. Le site n&apos;a pas changé. Réessayez.
        </p>
      ) : null}

      <ol className="mt-10 grid gap-6">
        {hero ? (
          <li className="rounded-md border border-line bg-white p-5">
            <p className="font-display text-3xl text-brand">{hero.title}</p>
            <p className="mt-2 text-lg text-muted">Toujours en premier, toujours affiché.</p>
            <SectionLinks ids={["hero"]} />
          </li>
        ) : null}
        {blocks.map((block, index) => {
          const group = homeBlockSections[block.id];
          return (
            <li
              key={block.id}
              className={`rounded-md border p-5 ${block.visible ? "border-line bg-white" : "border-dashed border-muted bg-sand"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-display text-3xl text-brand">{group.title}</p>
                  <p className="mt-2 text-lg text-muted">{block.visible ? "Affiché sur le site" : "Masqué sur le site"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <form action={moveBlock}>
                    <input type="hidden" name="id" value={block.id} />
                    <input type="hidden" name="direction" value="-1" />
                    <button className={adminQuiet} type="submit" disabled={index === 0}>
                      Monter<span className="sr-only"> {group.title}</span>
                    </button>
                  </form>
                  <form action={moveBlock}>
                    <input type="hidden" name="id" value={block.id} />
                    <input type="hidden" name="direction" value="1" />
                    <button className={adminQuiet} type="submit" disabled={index === blocks.length - 1}>
                      Descendre<span className="sr-only"> {group.title}</span>
                    </button>
                  </form>
                  <form action={toggleBlock}>
                    <input type="hidden" name="id" value={block.id} />
                    <button className={adminQuiet} type="submit">
                      {block.visible ? "Masquer" : "Afficher"}
                      <span className="sr-only"> {group.title}</span>
                    </button>
                  </form>
                </div>
              </div>
              <SectionLinks ids={group.sections} />
            </li>
          );
        })}
      </ol>

      {meta ? (
        <Link href={`/admin/accueil/${meta.id}`} className={`${adminCard} mt-10`}>
          <span className="font-display text-3xl text-brand">{meta.title}</span>
          <span className="mt-2 text-lg text-muted">{meta.hint}</span>
        </Link>
      ) : null}
    </main>
  );
}

function SectionLinks({ids}: {ids: readonly string[]}) {
  return (
    <ul className="mt-4 grid gap-2">
      {ids.map((id) => {
        const section = homeSection(id);
        if (!section) return null;
        return (
          <li key={id}>
            <Link
              href={`/admin/accueil/${section.id}`}
              className="flex min-h-11 flex-col justify-center rounded-md border border-line px-4 py-3 hover:border-brand"
            >
              <span className="text-lg font-semibold text-brand">Modifier : {section.title}</span>
              <span className="text-base text-muted">{section.hint}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
