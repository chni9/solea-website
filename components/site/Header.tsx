"use client";

import {List, X} from "@phosphor-icons/react";
import {useTranslations} from "next-intl";
import {useEffect, useState} from "react";
import {Logo} from "@/components/brand/Logo";
import {buttonClass} from "@/components/ui/ButtonLink";
import {homeAnchors, type HomeBlockId} from "@/content/types";
import {Link, usePathname} from "@/i18n/navigation";
import {routing, type Locale} from "@/i18n/routing";

const allLinks: {key: "method" | "poles" | "stay" | "tunisia" | "team"; block: HomeBlockId | null}[] = [
  {key: "method", block: "method"},
  {key: "poles", block: "poles"},
  {key: "stay", block: null},
  {key: "tunisia", block: "tunisia"},
  {key: "team", block: "trust"},
];

export function Header({locale, blocks}: {locale: Locale; blocks: HomeBlockId[]}) {
  const t = useTranslations("nav");
  const a11y = useTranslations("a11y");
  const [open, setOpen] = useState(false);
  const links = allLinks
    .filter((link) => link.block === null || blocks.includes(link.block))
    .map((link) => ({key: link.key, href: link.block ? `/#${homeAnchors[link.block]}` : "/programme"}));
  const contact = blocks.includes("contact");

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 bg-brand text-white">
      <div className="mx-auto flex h-20 w-full max-w-[1240px] items-center justify-between gap-6 px-5 min-[900px]:px-8">
        <Link href="/" aria-label="Soléa Longevity" className="logo-link shrink-0">
          <Logo tone="light" />
        </Link>

        <nav aria-label="Soléa" className="hidden items-center gap-6 min-[1100px]:flex">
          {links.map((link) => (
            <Link key={link.key} href={link.href} className="label inline-flex min-h-11 items-center underline-offset-[6px] hover:underline">
              {t(link.key)}
            </Link>
          ))}
          {contact ? (
            <Link href="/#contact" className={buttonClass.light}>
              {t("contact")}
            </Link>
          ) : null}
          <LocaleSwitch locale={locale} label={a11y("language")} />
        </nav>

        <div className="flex items-center gap-3 min-[1100px]:hidden">
          <LocaleSwitch
            locale={locale}
            label={a11y("language")}
            onNavigate={() => setOpen(false)}
          />
          <button
            type="button"
            className="inline-flex size-12 items-center justify-center rounded-md text-white"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} weight="light" /> : <List size={22} weight="light" />}
            <span className="sr-only">{open ? t("close") : t("open")}</span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="site-menu"
          className="menu-panel fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ivory px-6 pt-5 pb-10 min-[1100px]:hidden"
        >
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Soléa Longevity" onClick={() => setOpen(false)}>
              <Logo />
            </Link>
            <button
              type="button"
              className="inline-flex size-12 items-center justify-center rounded-md text-brand"
              onClick={() => setOpen(false)}
            >
              <X size={22} weight="light" />
              <span className="sr-only">{t("close")}</span>
            </button>
          </div>
          <nav className="mt-12 flex flex-col gap-2" aria-label="Soléa">
            {links.map((link) => (
              <Link
                key={link.key}
                href={link.href}
                className="menu-link title-2 border-b border-line py-4 text-brand"
                onClick={() => setOpen(false)}
              >
                {t(link.key)}
              </Link>
            ))}
            {contact ? (
              <Link
                href="/#contact"
                className={`${buttonClass.solid} menu-link mt-8 self-start`}
                onClick={() => setOpen(false)}
              >
                {t("contact")}
              </Link>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function LocaleSwitch({
  locale,
  label,
  onNavigate,
}: {
  locale: Locale;
  label: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="label flex items-center gap-1 text-brand-mist">
      <span className="sr-only">{label}</span>
      {routing.locales.map((item, index) => (
        <span key={item} className="flex items-center gap-2">
          {index > 0 ? <span aria-hidden="true">/</span> : null}
          <Link
            href={pathname}
            locale={item}
            hrefLang={item}
            aria-current={item === locale ? "page" : undefined}
            className={`inline-flex min-h-11 items-center px-1 ${item === locale ? "text-white underline underline-offset-4" : "hover:text-white"}`}
            onClick={onNavigate}
          >
            {item.toUpperCase()}
          </Link>
        </span>
      ))}
    </div>
  );
}
