import {mediaIds, type MediaId} from "./types";

/** Drop a file in `public/media/` and set its path here. `null` keeps the quiet frame. */
export const mediaFiles: Record<MediaId, string | null> = {
  "hero-coast": "/media/les-orangers.jpg",
  biofeedback: "/media/capteur-doigt.jpg",
  medina: "/media/sidi-bou-said.jpg",
  table: "/media/table-mediterraneenne.jpg",
  pines: "/media/marche-pinede.jpg",
  doctor: "/media/dr-lamia-chenik.jpg",
  "pole-cognitive": "/media/atelier-memoire.jpg",
  "pole-mobility": "/media/parcours-aquatique.jpg",
  "pole-nutrition": "/media/atelier-cuisine.jpg",
  "pole-calm": "/media/chambre-vue-mer.jpg",
  "pole-culture": "/media/ruines-carthage.jpg",
  "team-chenik": "/media/dr-lamia-chenik.jpg",
  "team-neuro": null,
  "team-physio": null,
  "team-nutrition": null,
  "team-sophro": null,
  "team-biographer": null,
};

export function isMediaId(value: string): value is MediaId {
  return (mediaIds as readonly string[]).includes(value);
}
