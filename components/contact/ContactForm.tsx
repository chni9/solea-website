"use client";

import {useState, type FormEvent, type ReactNode} from "react";
import {useTranslations} from "next-intl";
import {buttonClass} from "@/components/ui/ButtonLink";

type Errors = {
  name?: string;
  email?: string;
  phone?: string;
};

const fieldClass =
  "min-h-12 w-full rounded-md border border-line bg-cream px-4 font-sans text-base font-normal normal-case tracking-normal text-ink transition-[border-color] duration-300 placeholder:text-muted focus:border-brand";

export function ContactForm() {
  const t = useTranslations("form");
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const next: Errors = {};

    if (!name) next.name = t("required");
    if (!email) next.email = t("required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t("emailInvalid");
    if (phone.replace(/\D/g, "").length < 8) next.phone = t("phoneInvalid");

    setErrors(next);
    setSent(Object.keys(next).length === 0);
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-md bg-white px-6 py-8 shadow-[0_18px_50px_-36px_rgba(66,89,74,0.45)] min-[900px]:px-8"
    >
      <div className="grid gap-4 min-[700px]:grid-cols-2">
        <Field label={t("name")} error={errors.name} htmlFor="contact-name">
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder={t("namePlaceholder")}
            className={fieldClass}
            aria-invalid={Boolean(errors.name)}
          />
        </Field>
        <Field label={t("email")} error={errors.email} htmlFor="contact-email">
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
            className={fieldClass}
            aria-invalid={Boolean(errors.email)}
          />
        </Field>
        <Field label={t("phone")} error={errors.phone} htmlFor="contact-phone">
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder={t("phonePlaceholder")}
            className={fieldClass}
            aria-invalid={Boolean(errors.phone)}
          />
        </Field>
        <Field label={t("about")} htmlFor="contact-about">
          <select id="contact-about" name="about" className={fieldClass} defaultValue="self">
            <option value="self">{t("self")}</option>
            <option value="parent">{t("parent")}</option>
            <option value="couple">{t("couple")}</option>
          </select>
        </Field>
      </div>
      <div className="mt-4">
        <Field label={t("message")} htmlFor="contact-message">
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            placeholder={t("messagePlaceholder")}
            className={`${fieldClass} min-h-32 resize-y py-3`}
          />
        </Field>
      </div>
      <button type="submit" className={`${buttonClass.solid} mt-6 w-full`}>
        {t("submit")}
      </button>
      <p className="mt-4 text-sm leading-relaxed text-muted">{t("privacy")}</p>
      {sent ? (
        <p className="note-in mt-4 rounded-md bg-sage-mist px-4 py-3 text-base text-sage-deep" role="status">
          {t("success")}
        </p>
      ) : null}
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-2 font-label text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-sage">
      {label}
      {children}
      {error ? <span className="font-sans text-sm font-normal normal-case tracking-normal text-clay-deep">{error}</span> : null}
    </label>
  );
}
