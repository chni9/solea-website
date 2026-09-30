import {notFound} from "next/navigation";
import {SectionForm} from "@/components/admin/SectionForm";
import {Unavailable} from "@/components/site/Unavailable";
import {daySchema} from "@/lib/admin/schema";
import {photoChoices} from "@/lib/admin/pick";
import {readBoth} from "@/lib/content/load";

type PageProps = {params: Promise<{index: string}>};

export default async function DayPage({params}: PageProps) {
  const {index: raw} = await params;
  const index = Number(raw);
  const data = await readBoth();
  if (!data) return <Unavailable />;
  const french = data.fr.days[index];
  const english = data.en.days[index];
  if (!french || !english || !Number.isInteger(index)) notFound();

  return (
    <SectionForm
      target="day"
      extra={String(index)}
      title={french.title || "Journée"}
      hint="Cette journée apparaît sur la page du programme."
      schema={daySchema}
      fr={french}
      en={english}
      photos={photoChoices(data.fr, data.photos, data.photoSrc)}
      savedAt={data.updatedAt}
      view={{fr: "/programme", en: "/en/programme"}}
      back={{href: "/admin/programme/jours", label: "Les journées"}}
    />
  );
}
