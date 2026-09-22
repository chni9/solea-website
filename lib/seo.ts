export function languageAlternates(path: string) {
  const suffix = path === "/" ? "" : path;

  return {
    languages: {
      fr: suffix || "/",
      en: `/en${suffix}`,
      "x-default": suffix || "/",
    },
  };
}
