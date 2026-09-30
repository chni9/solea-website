# AGENTS.md — Soléa Longevity

> Rules for AI coding agents and developers.
> Single transverse source, loaded on every agent call. Keep it short.
> `CLAUDE.md` imports this file (`@AGENTS.md`).
> Playbooks, loaded on demand: `docs/agent/`.

## 1. Project snapshot

Soléa Longevity is a bilingual marketing site for a 12-day preventive stay in Tunisia, for people aged 65 and over and for the families who travel with that decision. Public pages: home, the 12-day programme, and one page per care area. French is the default locale. English lives under `/en`.

## 2. Source hierarchy

1. **Code + lock files** (`package.json`, `package-lock.json`).
2. **`mockup/Solea Longevity Boost.dc.html`** for facts, section order, and the colour story. **`docs/agent/decisions.md`** for choices made after the mockup.
3. **Explicit developer instructions in the current session.**
4. **Current framework docs via Context7**, for Next.js and next-intl only.

If the mockup and the code disagree on stack or layout, the code wins. If they disagree on a medical or commercial fact, stop and ask. Do not invent prices, addresses, clinical numbers, testimonials, or staff names.

## 3. Stack

| Layer | Choice |
|---|---|
| App | Next.js App Router, React, TypeScript |
| UI | Tailwind CSS v4, `next/font` |
| Copy | Typed catalogs in `content/`, chrome in `messages/` |
| i18n | next-intl, `localePrefix: as-needed` |
| Icons | `@phosphor-icons/react` (logo excluded: it is the brand mark) |

Exact versions live in `package.json`. Never add a dependency without updating it and the lockfile.

## 4. Repo map

- `app/[locale]/` — routes: `/`, `/programme`, `/poles/[slug]`, inside the `(public)` group
- `app/(admin)/admin` — content backoffice
- `components/home`, `components/pages` — page views
- `components/site` — header, footer
- `components/contact/ContactForm.tsx` — visual form, no request
- `components/media/PhotoSlot.tsx` — photo frames
- `content/` — FR and EN catalogs, media map. They seed an empty database. Live copy is Postgres.
- `messages/` — nav, footer, form strings
- `i18n/` — routing, navigation, request config
- `proxy.ts` — locale routing
- `Dockerfile`, `.dockerignore` — Coolify image build
- `mockup/` — design source, not compiled
- `docs/agent/` — playbooks (`deploy.md` for Coolify). `docs/backlog.md` — later work

## 5. Golden rules

1. Keep the mockup palette: cream `#FDFAF3`, sand `#F6EFE1`, sage `#3F5745` / `#42594A`, brand blue `#2166A5`, action blue `#2E6DA0`, sky `#7EB6DE`, clay `#C96736`.
2. Home section order stays: hero, figures, method, five areas, stay, technology, Tunisia, trust, team, contact.
3. Body text is 18px. Click targets are at least 44px. Action buttons use `#2E6DA0`, hover `#2166A5`.
4. Slugs stay French and shared across locales: `reveil-cognitif`, `equilibre-mobilite`, `assiette-longevite`, `serenite-sommeil`, `culture-recit-de-vie`.
5. No network call from the contact form until `docs/backlog.md` says the mail path exists.
6. Missing photos render `PhotoSlot` frames. Do not generate portraits.
7. Phone `+216 00 000 000` and `contact@solea-longevity.com` are placeholders from the mockup.
8. Motion is a short hero rise only, and it is off under `prefers-reduced-motion`.
9. No em dash or en dash in visible copy. Use a hyphen, a comma, or a new sentence.

## 6. Code conventions

- TypeScript strict. Formatter is the existing style: 2-space indent, no semicolons omitted, double quotes in TS.
- ESLint is `eslint.config.mjs` (`eslint-config-next`). `mockup/` is ignored.
- Tests are not set up. Prove a change with `npm run lint`, `npm run typecheck`, and `npm run build`.
- Server Components by default. `"use client"` only for the header menu and the form.
- Import the locale-aware `Link` from `@/i18n/navigation`, not `next/link`.

## 7. Up-to-date docs

Training data is stale on Next.js 16 and next-intl. Before writing framework APIs, fetch current docs with Context7. Locale routing uses `proxy.ts` and a named `proxy` export, not `middleware.ts`.

## 8. Workflow

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
```

**Definition of done**

- [ ] Lint clean
- [ ] `tsc --noEmit` passes
- [ ] Production build green
- [ ] Browser check of home, programme, one pole page, FR/EN, and the form success state
- [ ] No new dependency outside `package.json`

## 9. Commits

Recent history is empty. Use Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`.

## 10. Auto-maintenance

The files in `docs/agent/` are living documents. You maintain them automatically.

- **Keep this file short** (~200 lines max). Mechanical detail belongs in `docs/agent/*.md`.
- **Routing: before any non-trivial task, read the relevant playbook**, then propose a short plan before coding.
- **When you establish a new convention, recurring pattern, or non-trivial technical decision**: write it into the relevant `docs/agent/*.md` file, alongside the code.
- **Architecture decisions go to `docs/agent/decisions.md`**, append-only with a date. Never overwrite past entries.
- **Pattern files**: edit the relevant section, not the whole file.
- **The code is the source of truth**: if a playbook contradicts the code, fix the playbook.

Living docs: `docs/agent/`. Later work: `docs/backlog.md`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
