import {hasLocale} from "next-intl";
import {notFound} from "next/navigation";
import {en} from "./en";
import {fr} from "./fr";
import {poleSlugs, type Catalog, type Pole, type PoleSlug} from "./types";
import {routing, type Locale} from "@/i18n/routing";

const catalogs: Record<Locale, Catalog> = {fr, en};

export function isLocale(value: string): value is Locale {
  return hasLocale(routing.locales, value);
}

export function getCatalog(locale: string): Catalog {
  if (!isLocale(locale)) notFound();
  return catalogs[locale];
}

export function getPole(locale: string, slug: string): Pole {
  const pole = getCatalog(locale).poles.find((item) => item.slug === slug);
  if (!pole) notFound();
  return pole;
}

export function isPoleSlug(value: string): value is PoleSlug {
  return (poleSlugs as readonly string[]).includes(value);
}
