import type {Catalog} from "@/content/types";

export function photoUsages(catalog: Catalog) {
  const usages = new Map<string, string[]>();
  const add = (id: string | null, place: string) => {
    if (!id) return;
    const list = usages.get(id) ?? [];
    list.push(place);
    usages.set(id, list);
  };

  add(catalog.hero.photoId, "Haut de page");
  add(catalog.technology.photoId, "La technologie");
  add(catalog.trust.photoId, "La confiance");
  catalog.tunisia.photos.forEach((photo, index) => {
    add(photo.photoId, photo.caption.trim() || `Tunisie, photo ${index + 1}`);
  });
  catalog.team.members.forEach((member) => {
    add(member.photoId, member.name.trim() ? `Équipe, ${member.name.trim()}` : "Équipe");
  });
  catalog.poles.forEach((pole) => {
    add(pole.photoId, pole.title.trim() ? `Pôle ${pole.title.trim()}` : "Pôle");
  });

  return usages;
}

export function clearPhoto(catalog: Catalog, photoId: string): Catalog {
  const strip = (id: string | null) => (id === photoId ? null : id);
  return {
    ...catalog,
    hero: {...catalog.hero, photoId: strip(catalog.hero.photoId)},
    technology: {...catalog.technology, photoId: strip(catalog.technology.photoId)},
    trust: {...catalog.trust, photoId: strip(catalog.trust.photoId)},
    tunisia: {
      ...catalog.tunisia,
      photos: catalog.tunisia.photos.map((photo) => ({...photo, photoId: strip(photo.photoId)})),
    },
    team: {
      ...catalog.team,
      members: catalog.team.members.map((member) => ({...member, photoId: strip(member.photoId)})),
    },
    poles: catalog.poles.map((pole) => ({...pole, photoId: strip(pole.photoId)})),
  };
}
