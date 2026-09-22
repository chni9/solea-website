import type {Metadata} from "next";
import {setRequestLocale} from "next-intl/server";
import {ProgrammeView} from "@/components/pages/InnerViews";
import {getCatalog} from "@/content";
import {languageAlternates} from "@/lib/seo";

type PageProps = {
  params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {locale} = await params;
  const catalog = getCatalog(locale);

  return {
    title: catalog.meta.programmeTitle,
    description: catalog.meta.programmeDescription,
    alternates: languageAlternates("/programme"),
  };
}

export default async function ProgrammePage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);

  return <ProgrammeView catalog={getCatalog(locale)} />;
}
