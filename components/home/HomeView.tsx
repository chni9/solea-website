import {ContactForm} from "@/components/contact/ContactForm";
import {PhotoSlot} from "@/components/media/PhotoSlot";
import {ButtonLink} from "@/components/ui/ButtonLink";
import type {Catalog} from "@/content/types";
import {Link} from "@/i18n/navigation";

const shell = "mx-auto w-full max-w-[1240px] px-5 min-[900px]:px-8";
const title = "font-display text-[clamp(2.7rem,4.8vw,4rem)] leading-[1.08] tracking-[-0.025em] text-sage";

export function HomeView({
  catalog,
  photoUrl,
}: {
  catalog: Catalog;
  photoUrl: (id: string | null) => string | null;
}) {
  const {hero, stats, method, polesSection, stay, technology, tunisia, trust, team, contact, poles} =
    catalog;

  return (
    <main id="contenu">
      <section className="relative flex min-h-[calc(100dvh-4.5rem)] items-center overflow-hidden bg-sage-deep">
        <PhotoSlot
          src={photoUrl(hero.photoId)}
          caption={hero.photoCaption}
          captionPlacement="sr"
          priority
          ratio="h-full"
          sizes="100vw"
          surface="horizon"
          className="absolute inset-0 [&_div]:rounded-none"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,20,16,0.28)_0%,rgba(14,20,16,0.42)_42%,rgba(14,20,16,0.5)_68%,rgba(14,20,16,0.28)_100%)]"
          aria-hidden="true"
        />
        <div className={`${shell} relative pb-14 pt-10`}>
          <ul className="rise flex flex-wrap gap-x-5 gap-y-2">
            {hero.facts.map((fact, index) => (
              <li
                key={index}
                className="border-l border-white/45 pl-5 font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-white first:border-l-0 first:pl-0"
              >
                {fact}
              </li>
            ))}
          </ul>
          <h1 className="rise rise-2 mt-6 max-w-[11em] font-display text-[clamp(3.15rem,4.7vw,5rem)] leading-[1.04] tracking-[-0.03em] text-white">
            {hero.title}
          </h1>
          <p className="rise rise-3 mt-6 max-w-xl text-lg leading-relaxed text-white/90">{hero.lede}</p>
          <div className="rise rise-4 mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/#contact">{hero.primary}</ButtonLink>
            <ButtonLink href="/programme" variant="outlineLight">
              {hero.secondary}
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-cream" aria-label={stats.map((item) => item.value).join(", ")}>
        <dl className={`${shell} stagger grid gap-8 py-8 min-[700px]:grid-cols-4`}>
          {stats.map((item, index) => (
            <div key={index} className="reveal">
              <dt className="font-display text-[1.7rem] text-sage">{item.value}</dt>
              <dd className="mt-1 font-label text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
                {item.label}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="science" className="scroll-mt-24 py-24 min-[900px]:py-32">
        <div className={`${shell} grid items-start gap-16 min-[900px]:grid-cols-2`}>
          <div>
            <h2 className={title}>{method.title}</h2>
            <p className="mt-6 max-w-xl text-lg">{method.lede}</p>
            <div className="stagger mt-10 grid gap-8 border-t border-line pt-8">
              <div className="reveal">
                <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  {method.arrivalLabel}
                </p>
                <p className="mt-2 text-lg">{method.arrival}</p>
              </div>
              <div className="reveal border-t border-line pt-8">
                <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  {method.departureLabel}
                </p>
                <p className="mt-2 text-lg">{method.departure}</p>
              </div>
            </div>
          </div>
          <div>
            <h3 className="font-display text-3xl leading-tight text-sage">{method.capacitiesTitle}</h3>
            <p className="mt-4 max-w-md">{method.capacitiesLede}</p>
            <ol className="stagger mt-8 grid gap-3">
              {method.capacities.map((capacity, index) => (
                <li
                  key={index}
                  className="step capacity-step reveal border-l-2 border-sage-soft bg-sand py-4 pr-5 pl-5"
                  style={{["--step" as string]: String(index)}}
                >
                  <p className="font-display text-2xl text-sage">{capacity.title}</p>
                  <p className="mt-1 text-base text-muted">{capacity.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="poles" className="scroll-mt-24 bg-sand py-24 min-[900px]:py-32">
        <div className={shell}>
          <h2 className={`${title} max-w-[14ch]`}>{polesSection.title}</h2>
          <p className="mt-6 max-w-xl text-lg">{polesSection.lede}</p>
          <ul className="stagger mt-14 grid gap-5 min-[900px]:grid-cols-12">
            {poles.map((pole, index) => (
              <li
                key={pole.slug}
                className={`reveal ${
                  index === 0
                    ? "min-[900px]:col-span-7 min-[900px]:row-span-2"
                    : index < 3
                      ? "min-[900px]:col-span-5"
                      : "min-[900px]:col-span-6"
                }`}
              >
                <article className="lift group flex h-full flex-col overflow-hidden rounded-md bg-cream">
                  <PhotoSlot
                    src={photoUrl(pole.photoId)}
                    caption=""
                    decorative
                    flush
                    ratio={index === 0 ? "aspect-[16/11] min-[900px]:aspect-[16/10]" : "aspect-[16/9]"}
                    sizes={index === 0 ? "(min-width: 900px) 55vw, 100vw" : "(min-width: 900px) 40vw, 100vw"}
                  />
                  <div className="flex flex-1 flex-col px-7 pt-6 pb-7">
                    <p className="pr-2 font-label text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-muted">
                      {pole.photoCaption}
                    </p>
                    <h3 className="mt-3 font-display text-[1.85rem] leading-tight text-sage">{pole.title}</h3>
                    <p className="mt-4 flex-1 text-base leading-relaxed">{pole.lede}</p>
                    <Link
                      href={`/poles/${pole.slug}`}
                      className="more-link mt-6 inline-flex min-h-11 items-center self-start font-label text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-action hover:text-brand"
                    >
                      {polesSection.more}
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-24 min-[900px]:py-32">
        <div className={shell}>
          <h2 className={`${title} max-w-[16ch]`}>{stay.title}</h2>
          <p className="mt-6 max-w-xl text-lg">{stay.lede}</p>
          <ol className="stagger mt-14 grid border-t-2 border-sage-soft min-[900px]:grid-cols-5">
            {stay.phases.map((phase, index) => (
              <li
                key={index}
                className="reveal row-hover border-b border-line py-7 min-[900px]:border-r min-[900px]:border-b-0 min-[900px]:px-5 min-[900px]:first:pl-0 min-[900px]:last:border-r-0"
              >
                <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted">
                  {phase.label}
                </p>
                <h3 className="mt-3 font-display text-[1.65rem] text-sage">{phase.title}</h3>
                <p className="mt-2 text-base leading-relaxed">{phase.body}</p>
              </li>
            ))}
          </ol>
          <ButtonLink href="/programme" variant="outlineDark" className="mt-10">
            {stay.detail}
          </ButtonLink>
        </div>
      </section>

      <section className="reveal group bg-sand py-24 min-[900px]:py-32">
        <div className={`${shell} grid items-center gap-14 min-[900px]:grid-cols-[1.05fr_0.95fr]`}>
          <div>
            <h2 className={title}>{technology.title}</h2>
            <p className="mt-6 max-w-xl text-lg">{technology.lede}</p>
            <div className="mt-10 grid gap-8">
              {technology.tools.map((tool, index) => (
                <div key={index} className="border-t border-line pt-6">
                  <h3 className="font-display text-3xl text-sage">{tool.title}</h3>
                  <p className="mt-3 max-w-lg">{tool.body}</p>
                </div>
              ))}
            </div>
          </div>
          <PhotoSlot
            src={photoUrl(technology.photoId)}
            caption={technology.photoCaption}
            ratio="aspect-[4/5]"
            sizes="(min-width: 900px) 42vw, 100vw"
          />
        </div>
      </section>

      <section id="tunisie" className="scroll-mt-24 py-24 min-[900px]:py-32">
        <div className={shell}>
          <h2 className={`${title} max-w-[14ch]`}>
            {tunisia.title.split(" ").slice(0, -1).join(" ")}{" "}
            <em className="inline-block pb-1 leading-[1.15] font-medium italic">
              {tunisia.title.split(" ").slice(-1)}
            </em>
          </h2>
          <p className="mt-6 max-w-2xl text-lg">{tunisia.lede}</p>
          <ul className="stagger mt-14 grid gap-10 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
            {tunisia.points.map((point, index) => (
              <li key={index} className="reveal border-t border-sky pt-5">
                <h3 className="font-display text-2xl text-sage">{point.title}</h3>
                <p className="mt-3 text-base leading-relaxed">{point.body}</p>
              </li>
            ))}
          </ul>
          {tunisia.photos.length > 0 ? (
            <div className="stagger mt-14 grid gap-4 min-[900px]:grid-cols-12">
              <PhotoSlot
                src={photoUrl(tunisia.photos[0].photoId)}
                caption={tunisia.photos[0].caption}
                ratio="aspect-[16/10]"
                className="reveal min-[900px]:col-span-7"
                sizes="(min-width: 900px) 58vw, 100vw"
              />
              <div className="grid gap-4 min-[900px]:col-span-5">
                {tunisia.photos.slice(1).map((photo, index) => (
                  <PhotoSlot
                    key={index}
                    src={photoUrl(photo.photoId)}
                    caption={photo.caption}
                    ratio="aspect-[16/10]"
                    className="reveal"
                    sizes="(min-width: 900px) 34vw, 100vw"
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="group bg-sand py-24 min-[900px]:py-32">
        <div className={`${shell} grid items-center gap-14 min-[900px]:grid-cols-[0.82fr_1.18fr]`}>
          <PhotoSlot
            src={photoUrl(trust.photoId)}
            caption={trust.photoCaption}
            ratio="aspect-[4/5]"
            sizes="(min-width: 900px) 36vw, 100vw"
          />
          <div>
            <h2 className={title}>{trust.title}</h2>
            <p className="mt-6 text-lg">{trust.lede}</p>
            <ul className="stagger mt-10">
              {trust.points.map((point, index) => (
                <li key={index} className="reveal border-t border-line py-5">
                  <h3 className="font-display text-2xl text-sage">{point.title}</h3>
                  <p className="mt-2">{point.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-xl font-display text-2xl leading-[1.3] text-sage italic pb-1">
              {trust.portrait}
            </p>
          </div>
        </div>
      </section>

      <section id="equipe" className="scroll-mt-24 py-24 min-[900px]:py-32">
        <div className={shell}>
          <h2 className={`${title} max-w-[16ch]`}>{team.title}</h2>
          <p className="mt-6 max-w-xl text-lg">{team.lede}</p>
          <ul className="stagger mt-12 max-w-3xl">
            {team.members.map((member, index) => (
              <li
                key={index}
                className="reveal row-hover group grid grid-cols-[4.75rem_1fr] items-center gap-5 border-t border-line py-5"
              >
                <PhotoSlot
                  src={photoUrl(member.photoId)}
                  caption={member.name}
                  decorative
                  ratio="aspect-square"
                  sizes="76px"
                />
                <div>
                  <p className="font-display text-[1.7rem] leading-tight text-sage">{member.name}</p>
                  <p className="mt-1 font-label text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
                    {member.role}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 bg-sand py-24 min-[900px]:py-32">
        <div className={`${shell} stagger grid items-start gap-14 min-[900px]:grid-cols-2`}>
          <div className="reveal">
            <h2 className={title}>{contact.title}</h2>
            <p className="mt-6 text-lg">{contact.lede}</p>
            <ul className="mt-8 max-w-md">
              {contact.points.map((point, index) => (
                <li key={index} className="border-t border-line py-4 text-lg">
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal">
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  );
}
