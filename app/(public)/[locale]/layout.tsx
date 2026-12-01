import type {Metadata} from "next";
import {hasLocale, NextIntlClientProvider} from "next-intl";
import {setRequestLocale} from "next-intl/server";
import {notFound} from "next/navigation";
import type {ReactNode} from "react";
import {Unavailable} from "@/components/site/Unavailable";
import {Footer} from "@/components/site/Footer";
import {Header} from "@/components/site/Header";
import {readSite} from "@/lib/content/load";
import {routing, type Locale} from "@/i18n/routing";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{locale: string}>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({params}: LayoutProps): Promise<Metadata> {
  const {locale} = await params;
  const site = hasLocale(routing.locales, locale) ? await readSite(locale) : null;
  const name = site?.catalog.meta.siteName ?? "Soléa Longevity";

  return {
    title: {
      default: name,
      template: `%s | ${name}`,
    },
    description: site?.messages.footer.tagline,
  };
}

export default async function LocaleLayout({children, params}: LayoutProps) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const site = await readSite(locale);
  if (!site) return <Unavailable />;
  const blocks = site.catalog.blocks.filter((block) => block.visible).map((block) => block.id);

  return (
    <NextIntlClientProvider locale={locale} messages={site.messages}>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-3"
      >
        {site.messages.a11y.skip}
      </a>
      <Header locale={locale as Locale} blocks={blocks} />
      {children}
      <Footer locale={locale as Locale} blocks={blocks} />
    </NextIntlClientProvider>
  );
}
