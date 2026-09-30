import Link from "next/link";
import {addDay, moveDay, removeDay} from "@/lib/admin/actions";
import {adminButton, adminQuiet} from "@/components/admin/styles";
import {ConfirmSubmit} from "@/components/admin/ConfirmSubmit";
import {Unavailable} from "@/components/site/Unavailable";
import {readBoth} from "@/lib/content/load";

type PageProps = {searchParams: Promise<{erreur?: string}>};

export default async function DaysPage({searchParams}: PageProps) {
  const query = await searchParams;
  const data = await readBoth();
  if (!data) return <Unavailable />;

  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <Link href="/admin/programme" className="inline-flex min-h-11 items-center font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-sage">
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-sage">Les journées</h1>
      {query.erreur ? (
        <p className="mt-6 rounded-md border border-clay bg-sand px-4 py-3 text-lg">
          L&apos;enregistrement n&apos;a pas abouti. Le site n&apos;a pas changé. Réessayez.
        </p>
      ) : null}
      <ul className="mt-10 grid gap-4">
        {data.fr.days.map((day, index) => (
          <li key={index} className="rounded-md border border-line bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="mr-auto">
                <p className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
                  {day.label || `Jour ${index + 1}`}
                </p>
                <h2 className="font-display text-3xl text-sage">{day.title || "Sans titre"}</h2>
              </div>
              <Link href={`/admin/programme/jours/${index}`} className={adminButton}>
                Modifier
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <form action={moveDay}>
                <input type="hidden" name="index" value={index} />
                <input type="hidden" name="direction" value="-1" />
                <button className={adminQuiet} type="submit" disabled={index === 0}>
                  Monter
                </button>
              </form>
              <form action={moveDay}>
                <input type="hidden" name="index" value={index} />
                <input type="hidden" name="direction" value="1" />
                <button className={adminQuiet} type="submit" disabled={index === data.fr.days.length - 1}>
                  Descendre
                </button>
              </form>
              <ConfirmSubmit
                action={removeDay}
                label="Retirer"
                confirm="Retirer"
                question={`Retirer ${day.title || "ce jour"} ? La page française et la page anglaise perdent cet élément.`}
                fields={<input type="hidden" name="index" value={index} />}
              />
            </div>
          </li>
        ))}
      </ul>
      <form action={addDay} className="mt-6">
        <button className={adminButton} type="submit">
          Ajouter
        </button>
      </form>
    </main>
  );
}
