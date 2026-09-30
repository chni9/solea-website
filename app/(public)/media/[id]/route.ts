import {readPhotoFile} from "@/lib/content/store";

type RouteProps = {
  params: Promise<{id: string}>;
};

export async function GET(_request: Request, {params}: RouteProps) {
  const {id} = await params;
  const image = await readPhotoFile(id);
  if (!image) return new Response("Photo introuvable", {status: 404});

  return new Response(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
