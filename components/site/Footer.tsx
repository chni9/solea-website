import {getTranslations} from "next-intl/server";
import {Logo} from "@/components/brand/Logo";
import {homeAnchors, type HomeBlockId} from "@/content/types";
import {Link} from "@/i18n/navigation";
import type {Locale} from "@/i18n/routing";

const anchored: {key: "poles" | "tunisia" | "team"; block: HomeBlockId}[] = [
  {key: "poles", block: "poles"},
  {key: "tunisia", block: "tunisia"},
  {key: "team", block: "trust"},
];

export async function Footer({locale, blocks}: {locale: Locale; blocks: HomeBlockId[]}) {
  const t = await getTranslations({locale, namespace: "footer"});
  const links = anchored.filter((link) => blocks.includes(link.block));

  return (
    <footer className="border-t border-line bg-ivory">
      <div className="mx-auto grid w-full max-w-[1240px] gap-12 px-5 py-16 min-[900px]:grid-cols-4 min-[900px]:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-muted">{t("tagline")}</p>
        </div>
        <div>
          <p className="label text-muted">{t("stay")}</p>
          <ul className="mt-4 space-y-1">
            <li>
              <Link href="/programme" className="more-link inline-flex min-h-11 items-center text-brand hover:text-brand-deep">
                {t("programme")}
              </Link>
            </li>
            {links.map((link) => (
              <li key={link.key}>
                <Link
                  href={`/#${homeAnchors[link.block]}`}
                  className="more-link inline-flex min-h-11 items-center text-brand hover:text-brand-deep"
                >
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label text-muted">{t("contact")}</p>
          <ul className="mt-4 space-y-1">
            <li className="flex min-h-11 items-center">{t("phone")}</li>
            <li>
              <a
                href={`mailto:${t("email")}`}
                className="more-link inline-flex min-h-11 items-center text-brand hover:text-brand-deep"
              >
                {t("email")}
              </a>
            </li>
            <li className="flex min-h-11 items-center">{t("languages")}</li>
          </ul>
        </div>
        <div>
          <p className="label text-muted">{t("frame")}</p>
          <p className="mt-4 max-w-xs">{t("frameBody")}</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1240px] border-t border-line px-5 py-6 text-base text-muted min-[900px]:px-8">
        {t("rights")}
      </div>
    </footer>
  );
}
