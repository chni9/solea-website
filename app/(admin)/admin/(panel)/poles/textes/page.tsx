import {SectionForm} from "@/components/admin/SectionForm";
import {Unavailable} from "@/components/site/Unavailable";
import {polePageSchema} from "@/lib/admin/schema";
import {photoChoices} from "@/lib/admin/pick";
import {readBoth} from "@/lib/content/load";

export default async function PoleTextsPage() {
  const data = await readBoth();
  if (!data) return <Unavailable />;

  return (
    <SectionForm
      target="polePage"
      title="Textes communs des fiches"
      hint="Ces textes sont les mêmes sur chaque fiche. Le contenu de chaque pôle se modifie à part."
      schema={polePageSchema}
      fr={data.fr.polePage}
      en={data.en.polePage}
      photos={photoChoices(data.fr, data.photos, data.photoSrc)}
      savedAt={data.updatedAt}
      view={{fr: "/#poles", en: "/en#poles"}}
      back={{href: "/admin/poles"}}
    />
  );
}
