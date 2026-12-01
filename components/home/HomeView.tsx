import type {ReactNode} from "react";
import {ContactForm} from "@/components/contact/ContactForm";
import {PhotoSlot} from "@/components/media/PhotoSlot";
import {ButtonLink} from "@/components/ui/ButtonLink";
import {homeAnchors, type Catalog, type HomeBlockId, type Photo} from "@/content/types";
import {Link} from "@/i18n/navigation";

const shell = "mx-auto w-full max-w-[1240px] px-5 min-[900px]:px-8";

type Tone = "ivory" | "sand" | "dark";

const toneClass: Record<Tone, string> = {
  ivory: "bg-ivory",
  sand: "bg-sand",
  dark: "bg-brand text-white",
};

type BlockProps = {
  catalog: Catalog;
  photo: (id: string | null) => Photo | null;
  tone: Tone;
};

const blockViews: Record<HomeBlockId, (props: BlockProps) => ReactNode> = {
  method: MethodBlock,
  poles: PolesBlock,
  stay: StayBlock,
  tunisia: TunisiaBlock,
  trust: TrustBlock,
  contact: ContactBlock,
};

export function HomeView({catalog, photo}: Omit<BlockProps, "tone">) {
  const blocks = catalog.blocks.filter((block) => block.visible);
  const contactShown = blocks.some((block) => block.id === "contact");

  return (
    <main id="contenu">
      <Hero catalog={catalog} photo={photo} cta={contactShown} />
      {blocks.map((block, index) => {
        const View = blockViews[block.id];
        const tone: Tone = block.id === "trust" ? "dark" : index % 2 === 0 ? "ivory" : "sand";
        return <View key={block.id} catalog={catalog} photo={photo} tone={tone} />;
      })}
    </main>
  );
}

function Section({id, tone, children}: {id: HomeBlockId; tone: Tone; children: ReactNode}) {
  return (
    <section id={homeAnchors[id]} className={`section-y scroll-mt-24 ${toneClass[tone]}`}>
      <div className={shell}>{children}</div>
    </section>
  );
}

function Hero({catalog, photo, cta}: Omit<BlockProps, "tone"> & {cta: boolean}) {
  const {hero} = catalog;

  return (
    <section className="bg-sand">
      <div className="relative h-[min(68vh,42rem)] min-h-[20rem] overflow-hidden bg-sand">
        <PhotoSlot
          photo={photo(hero.photoId)}
          priority
          ratio="h-full"
          sizes="100vw"
          shape="flush"
          className="absolute inset-0"
        />
      </div>
      <div className="relative z-10 -mt-16 px-5 min-[900px]:-mt-28">
        <div className="rise mx-auto max-w-[900px] bg-sand px-2 pt-10 pb-16 text-center min-[900px]:px-12 min-[900px]:pt-14">
          <h1 className="title-1 mx-auto text-brand">{hero.title}</h1>
          {hero.lede ? <p className="measure rise rise-2 mx-auto mt-6">{hero.lede}</p> : null}
          {cta ? (
            <ButtonLink href="/#contact" className="rise rise-3 mt-9">
              {hero.primary}
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function MethodBlock({catalog, tone}: BlockProps) {
  const {method, stats} = catalog;
  const figure = tone === "ivory" ? "text-clay" : "text-brand";

  return (
    <Section id="method" tone={tone}>
      <h2 className="title-2 text-brand">{method.title}</h2>
      <p className="measure mt-6">{method.lede}</p>
      {stats.length > 0 ? (
        <dl className="mt-14 grid gap-x-8 gap-y-10 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
          {stats.map((item, index) => (
            <div key={index} className="border-t border-clay pt-5">
              <dt className={`font-display text-[2.5rem] leading-none ${figure}`}>{item.value}</dt>
              <dd className="mt-3 text-muted">{item.label}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="mt-16 grid items-start gap-14 min-[900px]:grid-cols-[5fr_7fr]">
        <div className="grid gap-8">
          <div className="border-t border-clay pt-5">
            <p className="label text-muted">{method.arrivalLabel}</p>
            <p className="mt-2">{method.arrival}</p>
          </div>
          <div className="border-t border-clay pt-5">
            <p className="label text-muted">{method.departureLabel}</p>
            <p className="mt-2">{method.departure}</p>
          </div>
        </div>
        <div>
          <h3 className="title-3 text-brand">{method.capacitiesTitle}</h3>
          <p className="measure mt-3">{method.capacitiesLede}</p>
          <ul className="mt-8 grid gap-x-8 gap-y-6 min-[700px]:grid-cols-2">
            {method.capacities.map((capacity, index) => (
              <li key={index} className="border-t border-line pt-4">
                <p className="font-semibold text-brand">{capacity.title}</p>
                <p className="mt-1 text-muted">{capacity.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

function PolesBlock({catalog, photo, tone}: BlockProps) {
  const {polesSection, poles} = catalog;

  return (
    <Section id="poles" tone={tone}>
      <h2 className="title-2 text-brand">{polesSection.title}</h2>
      <p className="measure mt-6">{polesSection.lede}</p>
      <ul className="mt-14 grid gap-x-8 gap-y-14 min-[700px]:grid-cols-2 min-[1000px]:grid-cols-3">
        {poles.map((pole) => (
          <li key={pole.slug}>
            <article className="flex h-full flex-col">
              <PhotoSlot
                photo={photo(pole.photoId)}
                ratio="aspect-[4/5]"
                sizes="(min-width: 1000px) 30vw, (min-width: 700px) 45vw, 100vw"
              />
              <div className="mt-6 flex flex-1 flex-col border-t border-clay pt-5">
                {pole.photoCaption ? <p className="label text-muted">{pole.photoCaption}</p> : null}
                <h3 className="title-3 mt-2 text-brand">{pole.title}</h3>
                <p className="mt-3 flex-1">{pole.lede}</p>
                <Link
                  href={`/poles/${pole.slug}`}
                  className="more-link mt-5 inline-flex min-h-11 items-center self-start font-semibold text-brand hover:text-brand-deep"
                >
                  {polesSection.more}
                  <span className="sr-only">, {pole.title}</span>
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function StayBlock({catalog, tone}: BlockProps) {
  const {stay} = catalog;
  const dotFill = tone === "sand" ? "bg-sand" : "bg-ivory";

  return (
    <Section id="stay" tone={tone}>
      <h2 className="title-2 text-brand">{stay.title}</h2>
      <p className="measure mt-6">{stay.lede}</p>
      <div className="relative mt-14">
        <div aria-hidden="true" className="absolute top-[7px] right-0 left-0 hidden h-px bg-clay min-[900px]:block" />
        <ol className="grid min-[900px]:grid-cols-5 min-[900px]:gap-8">
          {stay.phases.map((phase, index) => (
            <li
              key={index}
              className="relative border-l border-clay pb-10 pl-7 last:border-transparent last:pb-0 min-[900px]:border-l-0 min-[900px]:pt-10 min-[900px]:pb-0 min-[900px]:pl-0"
            >
              <span
                aria-hidden="true"
                className={`absolute top-1 -left-[8px] size-[15px] rounded-full border-2 border-clay ${dotFill} min-[900px]:top-0 min-[900px]:left-0`}
              />
              <p className="label text-muted">{phase.label}</p>
              <h3 className="title-3 mt-2 text-brand">{phase.title}</h3>
              <p className="mt-2">{phase.body}</p>
            </li>
          ))}
        </ol>
      </div>
      <ButtonLink href="/programme" variant="outlineDark" className="mt-12">
        {stay.detail}
      </ButtonLink>
    </Section>
  );
}

function TunisiaBlock({catalog, photo, tone}: BlockProps) {
  const {tunisia} = catalog;
  const photos = tunisia.photos.slice(0, 2);

  return (
    <Section id="tunisia" tone={tone}>
      <h2 className="title-2 text-brand">{tunisia.title}</h2>
      <p className="measure mt-6">{tunisia.lede}</p>
      <ul className="mt-14 grid gap-x-8 gap-y-10 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
        {tunisia.points.map((point, index) => (
          <li key={index} className="border-t border-clay pt-5">
            <h3 className="title-3 text-brand">{point.title}</h3>
            <p className="mt-3">{point.body}</p>
          </li>
        ))}
      </ul>
      {photos.length > 0 ? (
        <div className="mt-14 grid gap-8 min-[700px]:grid-cols-2">
          {photos.map((item, index) => (
            <PhotoSlot
              key={index}
              photo={photo(item.photoId)}
              caption={item.caption}
              ratio="aspect-[4/3]"
              sizes="(min-width: 700px) 45vw, 100vw"
            />
          ))}
        </div>
      ) : null}
    </Section>
  );
}

function TrustBlock({catalog, photo, tone}: BlockProps) {
  const {trust, technology, team} = catalog;
  const portrait = photo(trust.photoId);

  return (
    <Section id="trust" tone={tone}>
      <h2 className="title-2">{trust.title}</h2>
      <p className="measure mt-6 text-brand-mist">{trust.lede}</p>
      <ul className="mt-12 grid gap-x-8 gap-y-8 min-[900px]:grid-cols-3">
        {trust.points.map((point, index) => (
          <li key={index} className="border-t border-white/30 pt-5">
            <h3 className="font-semibold">{point.title}</h3>
            <p className="mt-2 text-brand-mist">{point.body}</p>
          </li>
        ))}
      </ul>
      {trust.portrait ? (
        <div className="mt-14 flex flex-col gap-6 min-[700px]:flex-row min-[700px]:items-center">
          {portrait ? (
            <PhotoSlot photo={portrait} shape="circle" ratio="aspect-square" sizes="128px" className="w-32 shrink-0" />
          ) : null}
          <p className="measure font-display text-[1.375rem] leading-snug min-[900px]:text-[1.625rem]">{trust.portrait}</p>
        </div>
      ) : null}

      <div className="mt-20 border-t border-white/30 pt-14">
        <h3 className="title-3">{technology.title}</h3>
        <p className="measure mt-4 text-brand-mist">{technology.lede}</p>
        <ul className="mt-10 grid gap-x-8 gap-y-8 min-[900px]:grid-cols-2">
          {technology.tools.map((tool, index) => (
            <li key={index} className="measure">
              <h4 className="font-semibold">{tool.title}</h4>
              <p className="mt-2 text-brand-mist">{tool.body}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-20 border-t border-white/30 pt-14">
        <h3 className="title-3">{team.title}</h3>
        <p className="measure mt-4 text-brand-mist">{team.lede}</p>
        <ul className="mt-10 grid gap-x-8 gap-y-8 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-3">
          {team.members.map((member, index) => (
            <li key={index} className="grid grid-cols-[4.5rem_1fr] items-center gap-5">
              <PhotoSlot photo={photo(member.photoId)} shape="circle" ratio="aspect-square" sizes="72px" />
              <div>
                <p className="font-semibold">{member.name}</p>
                <p className="mt-1 text-brand-mist">{member.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

function ContactBlock({catalog, tone}: BlockProps) {
  const {contact} = catalog;

  return (
    <Section id="contact" tone={tone}>
      <div className="grid items-start gap-14 min-[900px]:grid-cols-2">
        <div>
          <h2 className="title-2 text-brand">{contact.title}</h2>
          <p className="measure mt-6">{contact.lede}</p>
          <ul className="mt-8 max-w-md">
            {contact.points.map((point, index) => (
              <li key={index} className="border-t border-line py-4">
                {point}
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </Section>
  );
}
