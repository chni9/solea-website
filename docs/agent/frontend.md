# docs/agent/frontend.md — Frontend

> Read before changing layout, components, or styles. Transverse rules: `/AGENTS.md`. Related: `content.md`.
> Reference: `app/globals.css`, `components/home/HomeView.tsx`, `components/media/PhotoSlot.tsx`, `components/ui/ButtonLink.tsx`, `components/site/Header.tsx`.

## Golden rules

- Tokens live in `app/globals.css` `@theme`. Do not introduce a second palette.
- Pages are Server Components. The header and `ContactForm` are the client leaves.
- Use `ButtonLink` variants `solid`, `outlineLight` (on the hero), `outlineDark` (on cream).
- One radius: `rounded-md`. One display face: `font-display`. Labels: `font-label`.
- Below 900px, the header becomes a full-screen menu. Desktop nav stays on one line.

## Page shell

`app/[locale]/layout.tsx` sets the fonts, the skip link, `Header`, and `Footer`. New routes go under `app/[locale]/` and call `setRequestLocale`.

Home sections keep the mockup order inside `HomeView`. Anchor ids: `science`, `poles`, `tunisie`, `equipe`, `contact`. Programme is a route, not an anchor.

## Photo frames

```tsx
<PhotoSlot id="hero-coast" caption={hero.photoCaption} ratio="aspect-[4/5]" />
```

`id` must be a `MediaId`. The caption is visible under the frame, or `captionPlacement="sr"` when the surrounding heading already names the subject (hero, team row).

## What not to do

- Do not add a second client animation library for a hover.
- Do not put white text on `#7EB6DE`. Action fill is `#2E6DA0`.
- Do not put `backdrop-filter` on the sticky header. It becomes the containing block of the fixed mobile menu.
- Do not hand-draw UI icons. Phosphor `weight="light"` only. The sun-and-waves mark in `components/brand/Logo.tsx` is the logo, copied from the mockup.

## Checklist

- [ ] Cream page, sage footer, hero photo scrim
- [ ] 18px body, 44px targets, visible focus
- [ ] Motion is CSS only (`.lift`, `.media-zoom`, `.reveal`, `.nav-link`) and stays off under `prefers-reduced-motion`
- [ ] Mobile menu closes on navigation and Escape
