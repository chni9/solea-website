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

## 2026-09-30 · [P] · Demandes de contact dans le backoffice

Le formulaire enregistre la demande dans Postgres. Elle apparaît dans `/admin/messages`, avec un signal tant qu'elle n'est pas ouverte. Aucun e-mail n'est envoyé.

## 2026-09-30 · [T] · Coolify Dockerfile sur syskern

Déploiement via Dockerfile Next.js `standalone` sur Coolify, projet Perso Yassine, VPS syskern (`51.195.90.157`). Domaine temporaire `https://solea.boldys.ai`. Postgres géré par Coolify. Volume persistant sur `/app/data/media` pour `MEDIA_DIR`. Détail opérationnel : `docs/agent/deploy.md`.

## 2026-10-09 · [P] · Rythme Royal Mansour, polices libres

La page Longevity Boost de Royal Mansour Tamuda Bay sert de rythme, pas de charte. Les titres passent de Playfair à Fraunces (axe `SOFT` à 0, `opsz` à 144, graisse 400). Le corps et les étiquettes passent de Source Sans 3 et Montserrat à Hanken Grotesk. Recife Display Book et NB International restent sous licence, donc non hébergées. Les fichiers latin sont dans `app/fonts/`, chargés par `next/font/local`, parce que `next/font/google` casse sous Turbopack quand Google renvoie une URL de police sans extension. La palette crème, sauge et bleu d'action ne change pas. Le corps reste à 18px. Le hero pose le titre dans un bandeau crème sur la photo. Les journées du programme sont un accordéon, une entrée du catalogue par ligne, sans les regrouper sous les phases de l'accueil.

## 2026-12-01 · [P] · Note de design de Dr Lamia Chenik

Source : la note « Soléa, note de design pour le site » du 30 novembre 2026, reçue par e-mail. Elle remplace la palette du mockup et l'entrée du 2026-10-09 sur les polices.

Palette : bleu `#1F4E79` dominant, texte `#2A2A28`, secondaire `#5C5850`, terracotta `#B5552B` pour les filets et les grands chiffres, fond ivoire `#FBF8F2` et sable `#F3EBDD` en alternance. Le sauge, le ciel et le bleu d'action disparaissent. Survol des boutons `#173B5C` (pas dans la note, choisi plus foncé que le bleu). Le bandeau du haut est bleu. Le pied de page est ivoire. Le bloc confiance est la seule section sombre. Le terracotta sur sable fait 4,1:1, donc les grands chiffres passent en bleu quand leur bloc tombe sur du sable.

Polices : Playfair Display et Source Sans 3 par `next/font/google`, comme au commit `bb3ab18`, qui a été construit et déployé sans l'erreur Turbopack notée le 2026-10-09. Fraunces et Hanken Grotesk ne sont plus chargées. Leurs fichiers restent dans `app/fonts/`. Tailles : titres 56/36 px, titres de section 44/32 px, sous-titres 26/22 px, corps 19/18 px, étiquettes en capitales 14 px, boutons 17 px sur 52 px. Utilitaires `title-1`, `title-2`, `title-3`, `label`, `measure`, `section-y` dans `app/globals.css`.

Accueil : le haut de page garde photo, titre, texte et un seul bouton vers le formulaire. Puis sept blocs : la méthode (avec les chiffres), les pôles en grille de trois, le séjour en ligne de temps, la Tunisie (quatre points, deux photos), confiance et équipe (ICOPE, mesures et équipe fusionnés), le contact. Les cartes perdent cadres et ombres au profit d'un filet terracotta.

Admin : l'ordre et l'affichage des blocs sont dans `catalog.blocks`, écrit à l'identique dans les deux langues. Un catalogue sans `blocks` prend l'ordre par défaut, tout affiché. Les champs que l'accueil n'affiche plus (faits du haut de page, bouton secondaire, légende du haut de page, photo des mesures, légende du portrait) sortent des formulaires, et l'enregistrement d'une section les conserve en base. Chaque photo de l'album a un texte alternatif FR et EN et un point focal, dans la table `photos`.

Adresses : renommer un pôle garde l'ancienne adresse dans `formerSlugs`, qui redirige en 308. Les deux renommages du 30 novembre (`culture-recit-de-vie` vers `creativite-mindfulness`, `serenite-sommeil` vers `neuro-training`) sont antérieurs à ce champ et redirigent depuis `next.config.ts`. La correspondance suit l'ordre de la note.

Non fait, hors code : changer le mot de passe de l'admin (page `/admin/mot-de-passe`), la photo officielle de l'hôtel Alhambra, l'envoi des demandes par e-mail (pas d'adresse Soléa ni de fournisseur choisis).


## 2026-12-02 · [T] · Assistant IA par MCP

Claude peut modifier le site par un serveur MCP distant, connecté en OAuth avec le mot de passe de l'admin. Choix suivis : le gabarit `kamka-mcp-creation`.

Service à part dans `mcp/` (Express, SDK officiel `@modelcontextprotocol/sdk`), sur son sous-domaine `mcp.solea.boldys.ai`, image `Dockerfile.mcp`. Il n'écrit jamais le contenu : chaque outil appelle l'API interne du site (`/api/admin/*`), qui passe par `lib/admin/operations.ts`, la même couche que les formulaires de `/admin`. Les règles (champs obligatoires, deux langues de même longueur, anciennes adresses de pôle) restent donc à un seul endroit.

Le service signe un jeton court (HMAC, `MCP_API_SECRET`, une minute) pour chaque appel. Le jeton porte l'« époque » du mot de passe (`settings.updated_at`). Changer le mot de passe invalide toutes les connexions d'assistant. Le service garde ses propres tables (`mcp_clients`, `mcp_grants`, `mcp_tickets`) dans la même base, jetons stockés hachés.

Les outils sont des gestes, pas des tables : une mise à jour par section, avec un schéma généré depuis `lib/admin/schema.ts`. Pas d'outil pour le mot de passe. Les suppressions (pôle, jour, photo) existent et demandent confirmation dans la conversation.
