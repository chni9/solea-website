import {mkdir, readFile, unlink, writeFile} from "fs/promises";
import path from "path";
import {mediaDir} from "@/lib/db/schema";

const maxBytes = 8 * 1024 * 1024;

export type IncomingImage = {
  bytes: Buffer;
  mime: "image/jpeg" | "image/png" | "image/webp";
  ext: string;
};

export async function readImage(file: File): Promise<IncomingImage | {error: string}> {
  if (file.size > maxBytes) {
    return {error: "Cette photo est trop lourde. Choisissez un fichier de moins de 8 Mo."};
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const sniffed = sniff(bytes);
  if (!sniffed) return {error: "Choisissez une photo JPG, PNG ou WebP."};
  return {bytes, ...sniffed};
}

export async function writeImage(id: string, ext: string, bytes: Buffer) {
  await mkdir(mediaDir(), {recursive: true});
  const filename = `${id}${ext}`;
  await writeFile(path.join(/*turbopackIgnore: true*/ mediaDir(), filename), bytes);
  return filename;
}

export async function removeImage(filename: string) {
  await unlink(path.join(/*turbopackIgnore: true*/ mediaDir(), path.basename(filename))).catch(() => undefined);
}

export async function readStoredImage(filename: string) {
  const bytes = await readFile(path.join(/*turbopackIgnore: true*/ mediaDir(), path.basename(filename))).catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return null;
      throw error;
    },
  );
  if (!bytes) return null;
  const sniffed = sniff(bytes);
  if (!sniffed) return null;
  return {bytes, mime: sniffed.mime};
}

function sniff(bytes: Buffer) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return {mime: "image/jpeg" as const, ext: ".jpg"};
  }
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return {mime: "image/png" as const, ext: ".png"};
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return {mime: "image/webp" as const, ext: ".webp"};
  }
  return null;
}
