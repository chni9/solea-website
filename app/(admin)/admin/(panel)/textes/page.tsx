import {SectionForm} from "@/components/admin/SectionForm";
import {Unavailable} from "@/components/site/Unavailable";
import {chromeSchema} from "@/lib/admin/schema";
import {photoChoices} from "@/lib/admin/pick";
import {readBoth} from "@/lib/content/load";

export default async function ChromePage() {
  const data = await readBoth();
  if (!data) return <Unavailable />;

  return (
    <SectionForm
      target="chrome"
      title="Menu, pied de page et formulaire"
      hint="Ces textes sont sur toutes les pages. Le formulaire reste sans envoi."
      schema={chromeSchema}
      fr={data.chromeFr}
      en={data.chromeEn}
      photos={photoChoices(data.fr, data.photos, data.photoSrc)}
      savedAt={data.updatedAt}
      view={{fr: "/", en: "/en"}}
      back={{href: "/admin"}}
    />
  );
}
