# docs/agent/content.md — Content and locales

> Read before editing copy, routes, or photos. Transverse rules: `/AGENTS.md`.
> Reference: `content/fr.ts`, `content/en.ts`, `content/types.ts`, `content/media.ts`, `messages/fr.json`, `messages/en.json`, `i18n/routing.ts`.

## Runtime

The public site reads Postgres on each request (`lib/content/load.ts`). `content/` and `messages/` seed an empty database. After that, edits happen in `/admin`. A missing photo still renders the sage `PhotoSlot` frame.

## Golden rules

- Facts come from the mockup. A new clinical claim, price, or staff name is out of scope until a person provides it.
- `content/fr.ts` and `content/en.ts` both satisfy `SourceCatalog`. Change that type first, then both locales. The live site reads `Catalog` from Postgres.
- Chrome (nav, footer, form, skip link) lives in `messages/`. Long-form copy lives in the catalogs.
- French URLs have no prefix. English uses `/en`. Slugs do not change with the locale.
- Visible copy uses a hyphen or a comma. No em dash, no en dash.

## Add or edit a care area

On a seeded database, add the pole in `/admin`. The steps below change the seed used when the database is empty.

1. Add the slug to `poleSlugs` in `content/types.ts`.
2. Add the same `Pole` object, including `mediaId`, to both catalogs.
3. Add the media id to `mediaIds` and to `mediaFiles` (`null` until a file exists).
4. `generateStaticParams` in `app/[locale]/poles/[slug]/page.tsx` picks up `poleSlugs`.

`getPole` redirects a slug found in a pole's `formerSlugs` (308) and calls `notFound()` for any other unknown slug. Renaming a pole in `/admin` appends the old slug to `formerSlugs`.

## Home blocks

`catalog.blocks` holds the order and visibility of the home blocks, the same array in both locales. `/admin/accueil` moves and hides them. `parseCatalog` fills a missing or partial list with the default order, all visible, so a new block id only needs adding to `homeBlockIds` and `blockViews`.

## Photos

On a seeded database, photos live in the album at `/admin/photos`. Each one has a French and an English alt text and a focal point (`photos.alt_fr`, `alt_en`, `focus_x`, `focus_y`). A slot with no photo shows the sand frame. Do not point a slot at a generated face.

For the seed, put the file in `public/media/` and set the path in `content/media.ts`.

## Strings for client components

`Header` and `ContactForm` read `useTranslations`. Add the key to both JSON files. The form validates in the browser and never calls `fetch`.

## What not to do

- Do not translate a slug (`/poles/cognitive-awakening`).
- Do not duplicate a paragraph in both `messages/` and `content/`.
- Do not import `next/link` for an in-site href. Use `@/i18n/navigation`.
- Do not write a second English tone. Translate the French catalog.

## Checklist

- [ ] `fr` and `en` catalogs both typecheck against `Catalog`
- [ ] New slug is listed once in `poleSlugs` and in both catalogs
- [ ] `languageAlternates` in `lib/seo.ts` matches the public path
- [ ] Placeholder phone and email were not replaced with an invented address
