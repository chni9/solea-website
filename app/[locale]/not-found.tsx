import {Link} from "@/i18n/navigation";

export default function NotFound() {
  return (
    <main id="contenu" className="mx-auto flex min-h-[60vh] w-full max-w-[720px] flex-col justify-center px-5 py-24">
      <h1 className="font-display text-5xl text-sage">404</h1>
      <p className="mt-4 text-lg">Cette page n&apos;existe pas. This page does not exist.</p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center font-label text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-action"
      >
        Soléa
      </Link>
    </main>
  );
}
