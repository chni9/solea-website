# docs/agent/decisions.md — Architecture decisions log (append-only)

> ADR-lite. Append only, dated. Never overwrite a past entry.
> [P] = project decision. [T] = tooling decision.

## 2026-09-22 · [P] · Mockup récent comme source

Le site reprend les faits, l'ordre des sections et la palette de `mockup/Solea Longevity Boost.dc.html`. La v1 du mockup est hors sujet. La mise en page est plus éditoriale que la grille de cartes du mockup : hero plein écran, titres plus grands, pôles en composition inégale.

## 2026-09-22 · [P] · Périmètre des pages

Trois écrans : accueil, programme 12 jours, fiche par pôle. Français à la racine, anglais sous `/en`. Les slugs de pôles restent français dans les deux langues.

## 2026-09-22 · [P] · Public et promesse

L'accueil s'adresse autant à la personne de 65 ans et plus qu'à sa famille. Aucun prix public. Aucun témoignage. Le devis passe par le formulaire.

## 2026-09-22 · [P] · Photos plus tard

Les images réelles seront branchées dans `content/media.ts`. En attendant, `PhotoSlot` montre un cadre sauge et une légende. Pas de portraits générés.

## 2026-09-22 · [P] · Formulaire sans envoi

Le formulaire valide les champs et confirme à l'écran. Il n'envoie rien. Le message de succès le dit, pour ne pas prétendre qu'une demande a été enregistrée.

## 2026-09-22 · [P] · Contraste des boutons

Le bouton ciel `#7EB6DE` du mockup ne porte pas de texte blanc. Les actions utilisent `#2E6DA0`, survol `#2166A5`. Le ciel reste un filet. Le gris `#7D7A72` du mockup est assombri en `#5C584F` pour le texte secondaire.

## 2026-09-22 · [T] · Next.js 16 et next-intl

App Router, Tailwind v4, next-intl avec `localePrefix: as-needed`. Le routage de locale est dans `proxy.ts` (`export function proxy`), pas dans `middleware.ts`.

## 2026-09-22 · [P] · Non défini, à confirmer

`[UNDEFINED]` Ville exacte du centre. Le mockup cite l'aéroport de Tunis-Carthage, Carthage, Sidi Bou Saïd et la médina, sans adresse du séjour.

`[UNDEFINED]` Raison sociale, téléphone réel, e-mail réel, mentions légales. Les coordonnées affichées sont celles du mockup, et elles sont fictives.

`[UNDEFINED]` Noms de l'équipe hors Dr Lamia Chenik. Les autres lignes restent des fonctions.

## 2026-09-29 · [P] · Backoffice de contenu

Les textes et les photos affichés viennent de Postgres. `content/` et `messages/` remplissent une base vide, une seule fois. Ensuite, le backoffice `/admin` est la source. Un mot de passe, sans compte. Français et anglais s'enregistrent ensemble. Les photos sont des fichiers dans `MEDIA_DIR`, hors du dossier de déploiement. Le site, Postgres et ce dossier tournent sur le même VPS.

## 2026-09-30 · [T] · Coolify Dockerfile sur syskern

Déploiement via Dockerfile Next.js `standalone` sur Coolify, projet Perso Yassine, VPS syskern (`51.195.90.157`). Domaine temporaire `https://solea.boldys.ai`. Postgres géré par Coolify. Volume persistant sur `/app/data/media` pour `MEDIA_DIR`. Détail opérationnel : `docs/agent/deploy.md`.
