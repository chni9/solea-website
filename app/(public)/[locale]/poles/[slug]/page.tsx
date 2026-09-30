import type {Metadata} from "next";
import {setRequestLocale} from "next-intl/server";
import {PoleView} from "@/components/pages/InnerViews";
import {getPole} from "@/content";
import {languageAlternates} from "@/lib/seo";

type PageProps = {
  params: Promise<{locale: string; slug: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {locale, slug} = await params;
  const result = await getPole(locale, slug);
  if (!result) return {};

  return {
    title: result.pole.title,
    description: result.pole.lede,
    alternates: languageAlternates(`/poles/${result.pole.slug}`),
  };
}

export default async function PolePage({params}: PageProps) {
  const {locale, slug} = await params;
  setRequestLocale(locale);
  const result = await getPole(locale, slug);
  if (!result) return null;

  return <PoleView catalog={result.site.catalog} pole={result.pole} photoUrl={result.site.photoUrl} />;
}
