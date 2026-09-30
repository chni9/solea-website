import {PhotoSlot} from "@/components/media/PhotoSlot";
import {ButtonLink} from "@/components/ui/ButtonLink";
import type {Catalog, Pole} from "@/content/types";
import {Link} from "@/i18n/navigation";

const shell = "mx-auto w-full max-w-[1240px] px-5 min-[900px]:px-8";

export function ProgrammeView({catalog}: {catalog: Catalog}) {
  const page = catalog.programme;

  return (
    <main id="contenu">
      <section className="bg-sand py-16 min-[900px]:py-24">
        <div className={shell}>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-sage-soft hover:text-sage"
          >
            {page.back}
          </Link>
          <p className="mt-8 font-label text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">
            {page.kicker}
          </p>
          <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(2.8rem,5vw,4.4rem)] leading-[1.05] tracking-[-0.03em] text-sage">
            {page.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg">{page.lede}</p>
        </div>
      </section>

      <section className="py-16 min-[900px]:py-24">
        <div className="mx-auto w-full max-w-[860px] px-5 min-[900px]:px-8">
          <ol className="stagger border-l border-line pl-6">
            {catalog.days.map((day, index) => (
              <li key={index} className="reveal row-hover pb-10">
                  <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted">
                    {day.label}
                  </p>
                  <h2 className="mt-2 font-display text-3xl text-sage">{day.title}</h2>
                  <div className="mt-4 grid gap-3 min-[700px]:grid-cols-2">
                    <div className="rounded-md bg-sand px-5 py-4">
                      <p className="font-label text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
                        {page.morning}
                      </p>
                      <p className="mt-2 text-base">{day.morning}</p>
                    </div>
                    <div className="rounded-md bg-sand px-5 py-4">
                      <p className="font-label text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
                        {page.afternoon}
                      </p>
                      <p className="mt-2 text-base">{day.afternoon}</p>
                    </div>
                  </div>
                </li>
            ))}
          </ol>

          <div className="mt-6 grid items-center gap-6 rounded-md bg-sand px-6 py-8 min-[700px]:grid-cols-[1fr_auto]">
            <p className="font-display text-2xl leading-snug text-sage">{page.close}</p>
            <ButtonLink href="/#contact">{catalog.hero.primary}</ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}

export function PoleView({
  catalog,
  pole,
  photoUrl,
}: {
  catalog: Catalog;
  pole: Pole;
  photoUrl: (id: string | null) => string | null;
}) {
  const page = catalog.polePage;
  const index = catalog.poles.findIndex((item) => item.slug === pole.slug) + 1;

  return (
    <main id="contenu">
      <section className="bg-sand py-16 min-[900px]:py-24">
        <div className={shell}>
          <Link
            href="/#poles"
            className="inline-flex min-h-11 items-center font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-sage-soft hover:text-sage"
          >
            {page.back}
          </Link>
          <p className="mt-8 font-label text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">
            {page.index.replaceAll("{current}", String(index)).replaceAll("{total}", String(catalog.poles.length))}
          </p>
          <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(2.8rem,5vw,4.4rem)] leading-[1.05] tracking-[-0.03em] text-sage">
            {pole.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg">{pole.lede}</p>
        </div>
      </section>

      <section className="py-16 min-[900px]:py-24">
        <div className={`${shell} grid items-start gap-14 min-[900px]:grid-cols-[1.15fr_0.85fr]`}>
          <div>
            <h2 className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">
              {page.sessions}
            </h2>
            <ul className="stagger mt-6">
              {pole.sessions.map((session, index) => (
                <li key={index} className="reveal row-hover border-t border-line py-5">
                  <h3 className="font-display text-2xl text-sage">{session.title}</h3>
                  <p className="mt-2">{session.body}</p>
                </li>
              ))}
            </ul>
            <h2 className="mt-12 font-label text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">
              {page.brings}
            </h2>
            <p className="mt-4 max-w-xl text-lg">{pole.outcome}</p>
            <ButtonLink href="/#contact" className="mt-8">
              {catalog.hero.primary}
            </ButtonLink>
          </div>
          <div>
            <PhotoSlot
              src={photoUrl(pole.photoId)}
              caption={pole.photoCaption}
              ratio="aspect-[4/3]"
              sizes="(min-width: 900px) 36vw, 100vw"
            />
            <div className="mt-6 border-t border-line pt-5">
              <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
                {page.staff}
              </p>
              <p className="mt-2 text-lg">{pole.staff}</p>
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
                {page.capacity}
              </p>
              <p className="mt-2 text-lg">{pole.capacity}</p>
            </div>
          </div>
        </div>
        <div className={`${shell} mt-16 border-t border-line pt-8`}>
          <h2 className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">
            {page.others}
          </h2>
          <ul className="mt-5 flex flex-wrap gap-3">
            {catalog.poles.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/poles/${item.slug}`}
                  aria-current={item.slug === pole.slug ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-md border px-4 font-label text-[0.72rem] font-semibold uppercase tracking-[0.12em] ${
                    item.slug === pole.slug
                      ? "border-sage bg-sage text-cream"
                      : "border-line bg-white text-sage hover:border-sage"
                  }`}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
