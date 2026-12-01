import type {ContactAbout} from "./store";

const labels: Record<ContactAbout, string> = {
  self: "Moi-même",
  parent: "Un parent",
  couple: "Un couple",
};

export function aboutLabel(about: ContactAbout) {
  return labels[about];
}

export function formatWhen(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(date);
}
