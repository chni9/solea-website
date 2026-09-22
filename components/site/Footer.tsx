import {getTranslations} from "next-intl/server";
import {Logo} from "@/components/brand/Logo";
import {Link} from "@/i18n/navigation";
import type {Locale} from "@/i18n/routing";

export async function Footer({locale}: {locale: Locale}) {
  const t = await getTranslations({locale, namespace: "footer"});

  return (
    <footer className="bg-sage-deep text-cream">
      <div className="stagger mx-auto grid w-full max-w-[1240px] gap-12 px-5 py-16 min-[900px]:grid-cols-4 min-[900px]:px-8">
        <div className="reveal">
          <Logo tone="sage" />
          <p className="mt-5 max-w-xs text-base leading-relaxed text-sage-mist">{t("tagline")}</p>
        </div>
        <div className="reveal">
          <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sky">
            {t("stay")}
          </p>
          <ul className="mt-4 space-y-2.5 text-base">
            <li>
              <Link href="/programme" className="nav-link hover:text-white">
                {t("programme")}
              </Link>
            </li>
            <li>
              <Link href="/#poles" className="nav-link hover:text-white">
                {t("poles")}
              </Link>
            </li>
            <li>
              <Link href="/#tunisie" className="nav-link hover:text-white">
                {t("tunisia")}
              </Link>
            </li>
            <li>
              <Link href="/#equipe" className="nav-link hover:text-white">
                {t("team")}
              </Link>
            </li>
          </ul>
        </div>
        <div className="reveal">
          <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sky">
            {t("contact")}
          </p>
          <ul className="mt-4 space-y-2.5 text-base">
            <li>{t("phone")}</li>
            <li>
              <a href={`mailto:${t("email")}`} className="nav-link hover:text-white">
                {t("email")}
              </a>
            </li>
            <li>{t("languages")}</li>
          </ul>
        </div>
        <div className="reveal">
          <p className="font-label text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sky">
            {t("frame")}
          </p>
          <p className="mt-4 max-w-xs text-base leading-relaxed text-sage-mist">{t("frameBody")}</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1240px] border-t border-white/15 px-5 py-6 text-sm text-sage-mist min-[900px]:px-8">
        {t("rights")}
      </div>
    </footer>
  );
}
