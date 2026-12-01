# docs/agent/frontend.md — Frontend

> Read before changing layout, components, or styles. Transverse rules: `/AGENTS.md`. Related: `content.md`.
> Reference: `app/globals.css`, `components/home/HomeView.tsx`, `components/media/PhotoSlot.tsx`, `components/ui/ButtonLink.tsx`, `components/site/Header.tsx`.

## Golden rules

- Tokens live in `app/globals.css` `@theme`: `brand`, `brand-deep`, `brand-mist`, `ink`, `muted`, `clay`, `ivory`, `sand`, `line`, `field`. Do not introduce a second palette.
- Type goes through the utilities in `app/globals.css`: `title-1` (h1), `title-2` (section titles), `title-3` (sub-titles), `label` (14px caps), `measure` (680px text width), `section-y` (120px / 72px). Do not set a font size under 14px.
- Pages are Server Components. Client leaves: the header, `ContactForm`, `DayAccordion`, and the admin forms.
- Use `ButtonLink` variants `solid` and `outlineDark` on light backgrounds, `light` on the blue header.
- Cards have no border or shadow. A 1px `border-clay` rule sits above the text.
- Fonts: Playfair Display (`font-display`, weight 400) and Source Sans 3 (`font-sans`), loaded by `next/font/google` in `app/layout.tsx`.
- Below 1100px, the header becomes a full-screen menu. Desktop nav stays on one line.

## Page shell

`app/[locale]/layout.tsx` sets the skip link, `Header`, and `Footer`, and passes them the visible block ids so their links skip hidden blocks. New routes go under `app/[locale]/` and call `setRequestLocale`.

`HomeView` renders the hero, then `catalog.blocks` in order, skipping hidden ones, through the `blockViews` registry. Backgrounds alternate ivory and sand by position. `trust` is always the dark blue section. Anchor ids come from `homeAnchors` in `content/types.ts`. Programme is a route, not an anchor.

The hero is a photo, then a sand band that overlaps it: title, text, one button to the form. The button disappears when the contact block is hidden.

## Photo frames

```tsx
<PhotoSlot photo={photo(pole.photoId)} ratio="aspect-[4/5]" />
<PhotoSlot photo={photo(member.photoId)} shape="circle" ratio="aspect-square" sizes="72px" />
```

`photo(id)` returns `{src, alt, position}` from the album, or `null`. The alt text and the focal point are set per photo in `/admin/photos`. Every photo gets the `photo-tone` filter (saturation 85%, slight warm tone). Pole cards are 4:5. Team portraits are circles.

## What not to do

- Do not add a second client animation library for a hover.
- Do not use terracotta for text under 24px, or terracotta text on sand.
- Do not put light grey text on ivory. Secondary text is `text-muted`.
- Do not put `backdrop-filter` on the sticky header. It becomes the containing block of the fixed mobile menu.
- Do not hand-draw UI icons. Phosphor `weight="light"` only. The sun-and-waves mark in `components/brand/Logo.tsx` is the logo.

## Checklist

- [ ] Blue header, ivory and sand alternation, one dark section
- [ ] No text under 14px, 19px body on desktop, 44px targets, visible focus
- [ ] In-text links underlined (`more-link`)
- [ ] Motion is CSS only and stays off under `prefers-reduced-motion`
- [ ] Mobile menu closes on navigation and Escape
