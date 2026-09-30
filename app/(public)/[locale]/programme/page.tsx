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
  const site = await getCatalog(locale);
  if (!site) return {};

  return {
    title: site.catalog.meta.programmeTitle,
    description: site.catalog.meta.programmeDescription,
    alternates: languageAlternates("/programme"),
  };
}

export default async function ProgrammePage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const site = await getCatalog(locale);
  if (!site) return null;

  return <ProgrammeView catalog={site.catalog} />;
}
