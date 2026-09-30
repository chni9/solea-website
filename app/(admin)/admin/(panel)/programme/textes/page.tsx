import {SectionForm} from "@/components/admin/SectionForm";
import {Unavailable} from "@/components/site/Unavailable";
import {programmeSchema} from "@/lib/admin/schema";
import {photoChoices, pickProgramme} from "@/lib/admin/pick";
import {readBoth} from "@/lib/content/load";

export default async function ProgrammeTextPage() {
  const data = await readBoth();
  if (!data) return <Unavailable />;

  return (
    <SectionForm
      target="programme"
      title="Textes de la page"
      hint="Ces textes apparaissent sur la page du programme."
      schema={programmeSchema}
      fr={pickProgramme(data.fr)}
      en={pickProgramme(data.en)}
      photos={photoChoices(data.fr, data.photos, data.photoSrc)}
      savedAt={data.updatedAt}
      view={{fr: "/programme", en: "/en/programme"}}
      back={{href: "/admin/programme"}}
    />
  );
}
