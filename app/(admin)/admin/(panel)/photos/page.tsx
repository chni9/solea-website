import Link from "next/link";
import {Album} from "@/components/admin/Album";
import {Unavailable} from "@/components/site/Unavailable";
import {photoUsages} from "@/lib/content/usages";
import {readBoth} from "@/lib/content/load";

type PageProps = {searchParams: Promise<{erreur?: string}>};

export default async function PhotosPage({searchParams}: PageProps) {
  const query = await searchParams;
  const data = await readBoth();
  if (!data) return <Unavailable />;
  const usages = photoUsages(data.fr);

  return (
    <main className="mx-auto w-full max-w-[1100px] px-5 py-12">
      <Link href="/admin" className="inline-flex min-h-11 items-center label text-brand">
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-brand">Photos</h1>
      <p className="mt-4 max-w-2xl text-lg">Une photo peut être utilisée à plusieurs endroits. La remplacer ici la change partout.</p>
      {query.erreur ? (
        <p className="mt-6 rounded-md border border-clay bg-sand px-4 py-3 text-lg">
          L&apos;enregistrement n&apos;a pas abouti. Le site n&apos;a pas changé. Réessayez.
        </p>
      ) : null}
      <div className="mt-10">
        <Album
          photos={data.photos.map((photo) => ({
            id: photo.id,
            src: data.photoSrc(photo.id),
            places: usages.get(photo.id) ?? [],
            altFr: photo.alt_fr,
            altEn: photo.alt_en,
            focusX: photo.focus_x,
            focusY: photo.focus_y,
          }))}
        />
      </div>
    </main>
  );
}
