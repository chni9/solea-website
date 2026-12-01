"use client";

import {useState, type FormEvent, type ReactNode} from "react";
import {useTranslations} from "next-intl";
import {buttonClass} from "@/components/ui/ButtonLink";
import {submitContact} from "@/lib/contact/actions";

type Errors = {
  name?: string;
  email?: string;
  phone?: string;
};

const fieldClass =
  "min-h-13 w-full rounded-md border border-field bg-white px-4 font-sans text-[1.125rem] font-normal text-ink transition-[border-color] duration-300 placeholder:text-muted focus:border-brand aria-invalid:border-clay";

export function ContactForm() {
  const t = useTranslations("form");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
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
    setFormError("");
    setSent(false);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    const result = await submitContact(data);
    setPending(false);
    if (!result.ok) {
      setFormError(t("saveFailed"));
      return;
    }
    setSent(true);
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="border-t border-clay pt-8"
    >
      <div className="grid gap-5 min-[700px]:grid-cols-2">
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
      <div className="mt-5">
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
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button type="submit" className={`${buttonClass.solid} mt-6 w-full`} disabled={pending}>
        {t("submit")}
      </button>
      <p className="mt-4 text-base text-muted">{t("privacy")}</p>
      {formError ? (
        <p className="mt-4 border-l-2 border-clay pl-4 font-semibold" role="alert">
          {formError}
        </p>
      ) : null}
      {sent ? (
        <p className="note-in mt-4 border-l-2 border-brand pl-4 font-semibold text-brand" role="status">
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
    <label htmlFor={htmlFor} className="flex flex-col gap-2 text-[1.0625rem] font-semibold text-ink">
      {label}
      {children}
      {error ? <span className="border-l-2 border-clay pl-3 text-base font-normal">{error}</span> : null}
    </label>
  );
}
