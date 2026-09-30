import {notFound} from "next/navigation";
import {SectionForm} from "@/components/admin/SectionForm";
import {Unavailable} from "@/components/site/Unavailable";
import {readBoth} from "@/lib/content/load";
import {homeView, photoChoices, pickHome, sectionById} from "@/lib/admin/pick";

type PageProps = {
  params: Promise<{section: string}>;
  searchParams: Promise<{enligne?: string}>;
};

export default async function HomeSectionPage({params, searchParams}: PageProps) {
  const {section: sectionId} = await params;
  const query = await searchParams;
  const section = sectionById(sectionId);
  if (!section) notFound();
  const data = await readBoth();
  if (!data) return <Unavailable />;

  return (
    <SectionForm
      target={section.id}
      title={section.title}
      hint={section.hint}
      schema={section.schema}
      fr={pickHome(data.fr, section.id)}
      en={pickHome(data.en, section.id)}
      photos={photoChoices(data.fr, data.photos, data.photoSrc)}
      savedAt={data.updatedAt}
      view={homeView(section.id)}
      back={{href: "/admin/accueil"}}
      banner={query.enligne ? "enligne" : undefined}
    />
  );
}
