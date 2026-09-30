import Link from "next/link";
import {addPole, movePole, removePole} from "@/lib/admin/actions";
import {ConfirmSubmit} from "@/components/admin/ConfirmSubmit";
import {adminButton, adminCard, adminQuiet} from "@/components/admin/styles";
import {Unavailable} from "@/components/site/Unavailable";
import {readBoth} from "@/lib/content/load";

type PageProps = {searchParams: Promise<{erreur?: string}>};

export default async function PolesPage({searchParams}: PageProps) {
  const query = await searchParams;
  const data = await readBoth();
  if (!data) return <Unavailable />;

  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <Link href="/admin" className="inline-flex min-h-11 items-center font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-sage">
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-sage">Les pôles</h1>
      {query.erreur ? (
        <p className="mt-6 rounded-md border border-clay bg-sand px-4 py-3 text-lg">
          L&apos;enregistrement n&apos;a pas abouti. Le site n&apos;a pas changé. Réessayez.
        </p>
      ) : null}
      <Link href="/admin/poles/textes" className={`${adminCard} mt-10`}>
        <span className="font-display text-3xl text-sage">Textes communs des fiches</span>
        <span className="mt-2 text-lg text-muted">Les titres présents sur chaque fiche de pôle.</span>
      </Link>
      <ul className="mt-8 grid gap-4">
        {data.fr.poles.map((pole, index) => (
          <li key={pole.slug} className="rounded-md border border-line bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="mr-auto">
                <h2 className="font-display text-3xl text-sage">{pole.title || "Sans titre"}</h2>
                <p className="mt-1 text-lg text-muted">/poles/{pole.slug}</p>
              </div>
              <Link href={`/admin/poles/${pole.slug}`} className={adminButton}>
                Modifier
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <form action={movePole}>
                <input type="hidden" name="slug" value={pole.slug} />
                <input type="hidden" name="direction" value="-1" />
                <button className={adminQuiet} type="submit" disabled={index === 0}>
                  Monter
                </button>
              </form>
              <form action={movePole}>
                <input type="hidden" name="slug" value={pole.slug} />
                <input type="hidden" name="direction" value="1" />
                <button className={adminQuiet} type="submit" disabled={index === data.fr.poles.length - 1}>
                  Descendre
                </button>
              </form>
              <ConfirmSubmit
                action={removePole}
                label="Retirer"
                confirm="Retirer"
                question={`Retirer ${pole.title || "ce pôle"} ? Sa page publique sera retirée en français et en anglais.`}
                fields={<input type="hidden" name="slug" value={pole.slug} />}
              />
            </div>
          </li>
        ))}
      </ul>
      <form action={addPole} className="mt-6">
        <button className={adminButton} type="submit">
          Ajouter
        </button>
      </form>
    </main>
  );
}
