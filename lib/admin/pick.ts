import type {Catalog} from "@/content/types";
import {photoUsages} from "@/lib/content/usages";
import {homeSection, type HomeSectionId} from "@/lib/admin/schema";
import type {PhotoChoice} from "@/components/admin/SectionForm";

export function pickHome(catalog: Catalog, id: HomeSectionId) {
  switch (id) {
    case "hero":
      return catalog.hero;
    case "stats":
      return {items: catalog.stats};
    case "method":
      return catalog.method;
    case "poles":
      return catalog.polesSection;
    case "stay":
      return catalog.stay;
    case "technology":
      return catalog.technology;
    case "tunisia":
      return catalog.tunisia;
    case "trust":
      return catalog.trust;
    case "team":
      return catalog.team;
    case "contact":
      return catalog.contact;
    case "meta":
      return {
        siteName: catalog.meta.siteName,
        homeTitle: catalog.meta.homeTitle,
        homeDescription: catalog.meta.homeDescription,
      };
  }
}

export function pickProgramme(catalog: Catalog) {
  return {
    ...catalog.programme,
    programmeTitle: catalog.meta.programmeTitle,
    programmeDescription: catalog.meta.programmeDescription,
  };
}

export function photoChoices(
  catalog: Catalog,
  photos: {id: string; updated_at: Date}[],
  photoSrc: (id: string) => string,
): PhotoChoice[] {
  const usages = photoUsages(catalog);
  return photos.map((photo) => ({
    id: photo.id,
    src: photoSrc(photo.id),
    label: usages.get(photo.id)?.join(", ") || "Pas encore utilisée",
  }));
}

function localeView(path: string) {
  if (path.startsWith("/#")) return {fr: path, en: `/en${path.slice(1)}`};
  if (path === "/") return {fr: "/", en: "/en"};
  return {fr: path, en: `/en${path}`};
}

const homeViews: Record<string, string> = {
  method: "/#science",
  stats: "/#science",
  poles: "/#poles",
  stay: "/#sejour",
  tunisia: "/#tunisie",
  trust: "/#equipe",
  technology: "/#equipe",
  team: "/#equipe",
  contact: "/#contact",
};

export function sectionById(id: string) {
  return homeSection(id);
}

export function homeView(id: string) {
  return localeView(homeViews[id] ?? "/");
}
