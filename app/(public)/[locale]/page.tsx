import type {Metadata} from "next";
import {setRequestLocale} from "next-intl/server";
import {HomeView} from "@/components/home/HomeView";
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
    title: site.catalog.meta.homeTitle,
    description: site.catalog.meta.homeDescription,
    alternates: languageAlternates("/"),
  };
}

export default async function HomePage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const site = await getCatalog(locale);
  if (!site) return null;

  return <HomeView catalog={site.catalog} photoUrl={site.photoUrl} />;
}
