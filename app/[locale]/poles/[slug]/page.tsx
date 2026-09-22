import type {Metadata} from "next";
import {setRequestLocale} from "next-intl/server";
import {PoleView} from "@/components/pages/InnerViews";
import {getCatalog, getPole} from "@/content";
import {poleSlugs} from "@/content/types";
import {routing} from "@/i18n/routing";
import {languageAlternates} from "@/lib/seo";

type PageProps = {
  params: Promise<{locale: string; slug: string}>;
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    poleSlugs.map((slug) => ({locale, slug})),
  );
}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {locale, slug} = await params;
  const pole = getPole(locale, slug);

  return {
    title: pole.title,
    description: pole.lede,
    alternates: languageAlternates(`/poles/${pole.slug}`),
  };
}

export default async function PolePage({params}: PageProps) {
  const {locale, slug} = await params;
  setRequestLocale(locale);

  return <PoleView catalog={getCatalog(locale)} pole={getPole(locale, slug)} />;
}
