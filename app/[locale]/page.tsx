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
  const catalog = getCatalog(locale);

  return {
    title: catalog.meta.homeTitle,
    description: catalog.meta.homeDescription,
    alternates: languageAlternates("/"),
  };
}

export default async function HomePage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);

  return <HomeView catalog={getCatalog(locale)} />;
}
