import {homeBlockIds, type Catalog, type MediaId, type SourceCatalog} from "@/content/types";

export function toCatalog(source: SourceCatalog, photoIds: Map<MediaId, string | null>): Catalog {
  const id = (mediaId: MediaId) => photoIds.get(mediaId) ?? null;

  return {
    meta: source.meta,
    blocks: homeBlockIds.map((id) => ({id, visible: true})),
    hero: {...source.hero, photoId: id("hero-coast")},
    stats: source.stats,
    method: source.method,
    polesSection: source.polesSection,
    stay: source.stay,
    technology: {...source.technology, photoId: id("biofeedback")},
    tunisia: {
      ...source.tunisia,
      photos: source.tunisia.photos.map((photo) => ({
        caption: photo.caption,
        photoId: id(photo.mediaId),
      })),
    },
    trust: {...source.trust, photoId: id("doctor")},
    team: {
      ...source.team,
      members: source.team.members.map((member) => ({
        name: member.name,
        role: member.role,
        photoId: id(member.mediaId),
      })),
    },
    contact: source.contact,
    programme: source.programme,
    polePage: source.polePage,
    poles: source.poles.map((pole) => ({
      slug: pole.slug,
      title: pole.title,
      lede: pole.lede,
      sessions: pole.sessions,
      outcome: pole.outcome,
      staff: pole.staff,
      capacity: pole.capacity,
      photoCaption: pole.photoCaption,
      photoId: id(pole.mediaId),
      formerSlugs: [],
    })),
    days: source.days,
  };
}
