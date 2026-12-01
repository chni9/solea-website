import {notFound, permanentRedirect} from "next/navigation";
import {getPathname} from "@/i18n/navigation";
import {readSite} from "@/lib/content/load";

export async function getCatalog(locale: string) {
  return readSite(locale);
}

export async function getPole(locale: string, slug: string) {
  const site = await readSite(locale);
  if (!site) return null;
  const pole = site.catalog.poles.find((item) => item.slug === slug);
  if (pole) return {site, pole};
  const renamed = site.catalog.poles.find((item) => item.formerSlugs.includes(slug));
  if (renamed) permanentRedirect(getPathname({href: `/poles/${renamed.slug}`, locale}));
  notFound();
}
