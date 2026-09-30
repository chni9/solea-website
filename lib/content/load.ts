import {cache} from "react";
import {connection} from "next/server";
import {notFound} from "next/navigation";
import type {Catalog, Chrome} from "@/content/types";
import {isLocale} from "@/content/locale";
import {readDocuments} from "@/lib/content/store";

export type PublicSite = {
  catalog: Catalog;
  messages: Chrome;
  photoUrl: (id: string | null) => string | null;
  updatedAt: string;
};

export const readSite = cache(async (locale: string): Promise<PublicSite | null> => {
  await connection();
  if (!isLocale(locale)) notFound();
  try {
    const data = await readDocuments();
    if (!data) return null;
    const versions = new Map(data.photos.map((photo) => [photo.id, photo.updated_at.getTime().toString()]));
    return {
      catalog: locale === "en" ? data.en : data.fr,
      messages: locale === "en" ? data.chromeEn : data.chromeFr,
      updatedAt: data.updatedAt,
      photoUrl(id) {
        if (!id) return null;
        const version = versions.get(id);
        if (!version) return null;
        return `/media/${id}?v=${version}`;
      },
    };
  } catch (error) {
    console.error(error);
    return null;
  }
});

export async function readBoth() {
  await connection();
  try {
    const data = await readDocuments();
    if (!data) return null;
    const versions = new Map(data.photos.map((photo) => [photo.id, photo.updated_at.getTime().toString()]));
    return {
      ...data,
      photoSrc(id: string) {
        const version = versions.get(id);
        return version ? `/media/${id}?v=${version}` : `/media/${id}`;
      },
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}
