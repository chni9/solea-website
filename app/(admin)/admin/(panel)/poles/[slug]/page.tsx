import {notFound} from "next/navigation";
import {SectionForm} from "@/components/admin/SectionForm";
import {Unavailable} from "@/components/site/Unavailable";
import {poleSchema} from "@/lib/admin/schema";
import {photoChoices} from "@/lib/admin/pick";
import {readBoth} from "@/lib/content/load";

type PageProps = {
  params: Promise<{slug: string}>;
  searchParams: Promise<{enligne?: string}>;
};

export default async function PoleEditorPage({params, searchParams}: PageProps) {
  const {slug} = await params;
  const query = await searchParams;
  const data = await readBoth();
  if (!data) return <Unavailable />;
  const french = data.fr.poles.find((pole) => pole.slug === slug);
  const english = data.en.poles.find((pole) => pole.slug === slug);
  if (!french || !english) notFound();

  return (
    <SectionForm
      target="pole"
      extra={slug}
      title={french.title || "Pôle"}
      hint="Cette fiche a la même adresse en français et en anglais."
      schema={poleSchema}
      fr={french}
      en={english}
      photos={photoChoices(data.fr, data.photos, data.photoSrc)}
      savedAt={data.updatedAt}
      view={{fr: `/poles/${slug}`, en: `/en/poles/${slug}`}}
      back={{href: "/admin/poles", label: "Les pôles"}}
      banner={query.enligne ? "enligne" : undefined}
    />
  );
}
