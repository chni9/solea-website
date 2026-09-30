import {notFound} from "next/navigation";
import {readSite} from "@/lib/content/load";

export async function getCatalog(locale: string) {
  return readSite(locale);
}

export async function getPole(locale: string, slug: string) {
  const site = await readSite(locale);
  if (!site) return null;
  const pole = site.catalog.poles.find((item) => item.slug === slug);
  if (!pole) notFound();
  return {site, pole};
}
