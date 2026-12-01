import {hasLocale} from "next-intl";
import {getRequestConfig} from "next-intl/server";
import {readSite} from "@/lib/content/load";
import {routing} from "./routing";

const empty = {
  a11y: {skip: "", language: ""},
  nav: {method: "", poles: "", stay: "", tunisia: "", team: "", contact: "", open: "", close: ""},
  footer: {
    tagline: "",
    stay: "",
    programme: "",
    poles: "",
    tunisia: "",
    team: "",
    contact: "",
    phone: "",
    email: "",
    languages: "",
    frame: "",
    frameBody: "",
    rights: "",
  },
  form: {
    name: "",
    namePlaceholder: "",
    email: "",
    emailPlaceholder: "",
    phone: "",
    phonePlaceholder: "",
    about: "",
    self: "",
    parent: "",
    couple: "",
    message: "",
    messagePlaceholder: "",
    submit: "",
    privacy: "",
    success: "",
    saveFailed: "",
    required: "",
    emailInvalid: "",
    phoneInvalid: "",
  },
};

export default getRequestConfig(async ({requestLocale}) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const site = await readSite(locale);

  return {
    locale,
    messages: site?.messages ?? empty,
  };
});
