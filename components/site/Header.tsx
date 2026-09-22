"use client";

import {List, X} from "@phosphor-icons/react";
import {useTranslations} from "next-intl";
import {useEffect, useState} from "react";
import {Logo} from "@/components/brand/Logo";
import {buttonClass} from "@/components/ui/ButtonLink";
import {Link, usePathname} from "@/i18n/navigation";
import {routing, type Locale} from "@/i18n/routing";

const links = [
  {href: "/#science", key: "method"},
  {href: "/#poles", key: "poles"},
  {href: "/programme", key: "stay"},
  {href: "/#tunisie", key: "tunisia"},
  {href: "/#equipe", key: "team"},
] as const;

export function Header({locale}: {locale: Locale}) {
  const t = useTranslations("nav");
  const a11y = useTranslations("a11y");
  const [open, setOpen] = useState(false);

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
    <header className="sticky top-0 z-40 border-b border-line bg-cream">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-[1240px] items-center justify-between gap-6 px-5 min-[900px]:px-8">
        <Link href="/" aria-label="Soléa Longevity" className="logo-link shrink-0">
          <Logo />
        </Link>

        <nav
          aria-label="Soléa"
          className="hidden items-center gap-6 font-label text-[0.72rem] font-semibold uppercase tracking-[0.13em] text-sage min-[900px]:flex"
        >
          {links.map((link) => (
            <Link key={link.key} href={link.href} className="nav-link py-2 hover:text-clay-deep">
              {t(link.key)}
            </Link>
          ))}
          <Link href="/#contact" className={buttonClass.solid}>
            {t("contact")}
          </Link>
          <LocaleSwitch locale={locale} label={a11y("language")} />
        </nav>

        <div className="flex items-center gap-3 min-[900px]:hidden">
          <LocaleSwitch
            locale={locale}
            label={a11y("language")}
            onNavigate={() => setOpen(false)}
          />
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md text-sage"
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
          className="menu-panel fixed inset-0 z-50 flex flex-col bg-cream px-6 pt-6 min-[900px]:hidden"
        >
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Soléa Longevity" onClick={() => setOpen(false)}>
              <Logo />
            </Link>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-md text-sage"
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
                className="menu-link border-b border-line py-4 font-display text-4xl text-sage"
                onClick={() => setOpen(false)}
              >
                {t(link.key)}
              </Link>
            ))}
            <Link
              href="/#contact"
              className={`${buttonClass.solid} menu-link mt-8 self-start`}
              onClick={() => setOpen(false)}
            >
              {t("contact")}
            </Link>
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
    <div className="flex items-center gap-2 font-label text-[0.72rem] font-semibold tracking-[0.14em] text-muted">
      <span className="sr-only">{label}</span>
      {routing.locales.map((item, index) => (
        <span key={item} className="flex items-center gap-2">
          {index > 0 ? <span aria-hidden="true">/</span> : null}
          <Link
            href={pathname}
            locale={item}
            hrefLang={item}
            aria-current={item === locale ? "page" : undefined}
            className={item === locale ? "text-sage" : "hover:text-sage"}
            onClick={onNavigate}
          >
            {item.toUpperCase()}
          </Link>
        </span>
      ))}
    </div>
  );
}
