import {PhotoSlot} from "@/components/media/PhotoSlot";
import {DayAccordion} from "@/components/pages/DayAccordion";
import {ButtonLink} from "@/components/ui/ButtonLink";
import type {Catalog, Photo, Pole} from "@/content/types";
import {Link} from "@/i18n/navigation";

const shell = "mx-auto w-full max-w-[1240px] px-5 min-[900px]:px-8";
const pageTitle = "title-1 mt-4 text-brand";

export function ProgrammeView({catalog}: {catalog: Catalog}) {
  const page = catalog.programme;

  return (
    <main id="contenu">
      <section className="bg-sand py-16 min-[900px]:py-24">
        <div className={shell}>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center label text-muted hover:text-brand"
          >
            {page.back}
          </Link>
          <p className="mt-8 label text-muted">
            {page.kicker}
          </p>
          <h1 className={pageTitle}>{page.title}</h1>
          <p className="measure mt-6">{page.lede}</p>
        </div>
      </section>

      <section className="section-y">
        <div className="mx-auto w-full max-w-[860px] px-5 min-[900px]:px-8">
          <DayAccordion days={catalog.days} morning={page.morning} afternoon={page.afternoon} />

          <div className="mt-12 grid items-center gap-6 border-t border-clay pt-8 min-[700px]:grid-cols-[1fr_auto]">
            <p className="title-3 text-brand">{page.close}</p>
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
  photo,
}: {
  catalog: Catalog;
  pole: Pole;
  photo: (id: string | null) => Photo | null;
}) {
  const page = catalog.polePage;
  const index = catalog.poles.findIndex((item) => item.slug === pole.slug) + 1;

  return (
    <main id="contenu">
      <section className="bg-sand py-16 min-[900px]:py-24">
        <div className={shell}>
          <Link
            href="/#poles"
            className="inline-flex min-h-11 items-center label text-muted hover:text-brand"
          >
            {page.back}
          </Link>
          <p className="mt-8 label text-muted">
            {page.index.replaceAll("{current}", String(index)).replaceAll("{total}", String(catalog.poles.length))}
          </p>
          <h1 className={pageTitle}>{pole.title}</h1>
          <p className="measure mt-6">{pole.lede}</p>
        </div>
      </section>

      <section className="section-y">
        <div className={`${shell} grid items-start gap-14 min-[900px]:grid-cols-[1.15fr_0.85fr]`}>
          <div>
            <h2 className="label text-muted">
              {page.sessions}
            </h2>
            <ul className="stagger mt-6">
              {pole.sessions.map((session, index) => (
                <li key={index} className="reveal measure border-t border-clay py-6">
                  <h3 className="title-3 text-brand">{session.title}</h3>
                  <p className="mt-2">{session.body}</p>
                </li>
              ))}
            </ul>
            <h2 className="mt-12 label text-muted">
              {page.brings}
            </h2>
            <p className="measure mt-4">{pole.outcome}</p>
            <ButtonLink href="/#contact" className="mt-8">
              {catalog.hero.primary}
            </ButtonLink>
          </div>
          <div>
            <PhotoSlot
              photo={photo(pole.photoId)}
              caption={pole.photoCaption}
              ratio="aspect-[4/5]"
              sizes="(min-width: 900px) 36vw, 100vw"
            />
            <div className="mt-6 border-t border-line pt-5">
              <p className="label text-muted">
                {page.staff}
              </p>
              <p className="mt-2">{pole.staff}</p>
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <p className="label text-muted">
                {page.capacity}
              </p>
              <p className="mt-2">{pole.capacity}</p>
            </div>
          </div>
        </div>
        <div className={`${shell} mt-16 border-t border-line pt-8`}>
          <h2 className="label text-muted">
            {page.others}
          </h2>
          <ul className="mt-5 flex flex-wrap gap-3">
            {catalog.poles.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/poles/${item.slug}`}
                  aria-current={item.slug === pole.slug ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-md px-4 text-[1.0625rem] font-semibold ${
                    item.slug === pole.slug ? "bg-brand text-white" : "more-link text-brand hover:text-brand-deep"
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
