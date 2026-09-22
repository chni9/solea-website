import {mediaIds, type MediaId} from "./types";

/** Drop a file in `public/media/` and set its path here. `null` keeps the quiet frame. */
export const mediaFiles: Record<MediaId, string | null> = {
  "hero-coast": null,
  biofeedback: null,
  medina: null,
  table: null,
  pines: null,
  doctor: null,
  "pole-cognitive": null,
  "pole-mobility": null,
  "pole-nutrition": null,
  "pole-calm": null,
  "pole-culture": null,
  "team-chenik": null,
  "team-neuro": null,
  "team-physio": null,
  "team-nutrition": null,
  "team-sophro": null,
  "team-biographer": null,
};

export function isMediaId(value: string): value is MediaId {
  return (mediaIds as readonly string[]).includes(value);
}
