import {hasLocale} from "next-intl";
import {routing, type Locale} from "@/i18n/routing";

export function isLocale(value: string): value is Locale {
  return hasLocale(routing.locales, value);
}
