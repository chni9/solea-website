import type {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import type {CallToolResult, ToolAnnotations} from "@modelcontextprotocol/sdk/types.js";
import {z} from "zod";
import {
  chromeSchema,
  contactSchema,
  daySchema,
  heroSchema,
  homeMetaSchema,
  methodSchema,
  polePageSchema,
  poleSchema,
  polesIntroSchema,
  programmeSchema,
  staySchema,
  statsSchema,
  teamSchema,
  technologySchema,
  trustSchema,
  tunisiaSchema,
  type FieldSchema,
} from "../../lib/admin/schema.js";
import {api, ApiError, UserError} from "./api.js";
import {config} from "./config.js";
import {localeInputs, photoIdSchema} from "./fields.js";
import {createUploadLink, downloadImage, storePhoto, uploadStatus} from "./files.js";
import {grantOf, type GrantInfo} from "./provider.js";

type Kind = "read" | "write" | "delete";

const annotations: Record<Kind, ToolAnnotations> = {
  read: {readOnlyHint: true, openWorldHint: false},
  write: {readOnlyHint: false, destructiveHint: false, openWorldHint: false},
  delete: {readOnlyHint: false, destructiveHint: true, openWorldHint: false},
};

const homeBlocks = ["method", "poles", "stay", "tunisia", "trust", "contact"] as const;

const sections: {id: string; tool: string; title: string; fields: FieldSchema[]; about: string}[] = [
  {
    id: "hero",
    tool: "update_hero",
    title: "Modifier le haut de l'accueil",
    fields: heroSchema,
    about: "Haut de la page d'accueil : grand titre, texte dessous, texte du bouton qui mène au formulaire, photo de fond.",
  },
  {
    id: "method",
    tool: "update_method",
    title: "Modifier le bloc La méthode",
    fields: methodSchema,
    about: "Bloc « La méthode » : titre, introduction, repères d'arrivée et de départ, capacités suivies.",
  },
  {
    id: "stats",
    tool: "update_key_figures",
    title: "Modifier les chiffres clés",
    fields: statsSchema,
    about: "Chiffres clés affichés dans le bloc « La méthode » (items : chiffre et précision).",
  },
  {
    id: "poles",
    tool: "update_poles_intro",
    title: "Modifier l'introduction des pôles",
    fields: polesIntroSchema,
    about: "Introduction du bloc des pôles sur l'accueil : titre, texte, libellé du lien vers chaque fiche. Une fiche pôle se modifie avec update_pole.",
  },
  {
    id: "stay",
    tool: "update_stay",
    title: "Modifier le bloc Le séjour",
    fields: staySchema,
    about: "Bloc « Le séjour » : titre, introduction, texte du bouton vers le programme, étapes de la ligne de temps.",
  },
  {
    id: "tunisia",
    tool: "update_tunisia",
    title: "Modifier le bloc La Tunisie",
    fields: tunisiaSchema,
    about: "Bloc « La Tunisie » : titre, introduction, points, photos avec légende (les deux premières sont affichées).",
  },
  {
    id: "trust",
    tool: "update_trust",
    title: "Modifier le bloc La confiance",
    fields: trustSchema,
    about: "Bloc confiance, la section bleue : titre, introduction, points, phrase de signature et portrait à côté.",
  },
  {
    id: "technology",
    tool: "update_measures",
    title: "Modifier les mesures",
    fields: technologySchema,
    about: "Partie « progrès mesurés » du bloc confiance : titre, introduction, outils de mesure.",
  },
  {
    id: "team",
    tool: "update_team",
    title: "Modifier l'équipe",
    fields: teamSchema,
    about: "Partie équipe du bloc confiance : titre, introduction, membres (nom, fonction, photo).",
  },
  {
    id: "contact",
    tool: "update_contact_intro",
    title: "Modifier le texte du contact",
    fields: contactSchema,
    about: "Texte à côté du formulaire de contact : titre, introduction, liste de phrases.",
  },
  {
    id: "meta",
    tool: "update_home_meta",
    title: "Modifier le titre de l'onglet",
    fields: homeMetaSchema,
    about: "Nom du site, titre de l'onglet de l'accueil et résumé pour les moteurs de recherche.",
  },
  {
    id: "programme",
    tool: "update_programme_page",
    title: "Modifier la page programme",
    fields: programmeSchema,
    about: "Page /programme : petit titre, titre, introduction, libellés matin et après-midi, phrase de fin, titre de l'onglet et résumé pour les moteurs. Les jours se modifient avec update_programme_day.",
  },
  {
    id: "polePage",
    tool: "update_pole_page_labels",
    title: "Modifier les libellés des fiches pôles",
    fields: polePageSchema,
    about: "Intitulés communs à toutes les fiches pôles : lien de retour, numéro du pôle, titres des parties.",
  },
  {
    id: "chrome",
    tool: "update_site_texts",
    title: "Modifier le menu, le pied de page ou le formulaire",
    fields: chromeSchema,
    about: "Textes communs à toutes les pages : menu (nav), accessibilité (a11y), pied de page (footer : téléphone, e-mail, mentions) et formulaire de contact (form : libellés, erreurs, message après l'envoi). Les sous-objets se fusionnent : n'envoyez que les champs à changer.",
  },
];

const sectionIds = sections.map((section) => section.id) as [string, ...string[]];

const updateRules =
  "Seuls les champs envoyés changent. Une liste envoyée remplace toute la liste, dans la langue où elle est envoyée ; une liste qui change de longueur doit être envoyée dans les deux langues. Lisez d'abord le contenu actuel. Le changement est en ligne aussitôt.";

function site(path: string) {
  return `${config.siteUrl}${path}`;
}

function pages(path: string) {
  return {url: site(path), urlEn: site(path === "/" ? "/en" : `/en${path}`)};
}

function asJson(value: unknown): CallToolResult {
  return {content: [{type: "text", text: JSON.stringify(value, null, 2)}]};
}

function failure(message: string): CallToolResult {
  return {isError: true, content: [{type: "text", text: message}]};
}

type Patch = {fr?: Record<string, unknown>; en?: Record<string, unknown>};

function patchBody(args: Patch) {
  if (!args.fr && !args.en) throw new UserError("Envoyez au moins un champ, en français (fr) ou en anglais (en).");
  return {fr: args.fr, en: args.en};
}

export function registerTools(server: McpServer) {
  function tool<Shape extends z.ZodRawShape>(
    name: string,
    spec: {title: string; description: string; kind: Kind; input: Shape},
    run: (args: z.infer<z.ZodObject<Shape>>, grant: GrantInfo) => Promise<unknown>,
  ) {
    server.registerTool(
      name,
      {title: spec.title, description: spec.description, inputSchema: spec.input, annotations: {title: spec.title, ...annotations[spec.kind]}},
      (async (args: z.infer<z.ZodObject<Shape>>, extra: {authInfo?: Parameters<typeof grantOf>[0]}) => {
        try {
          return asJson(await run(args, grantOf(extra.authInfo)));
        } catch (error) {
          if (error instanceof ApiError || error instanceof UserError) return failure(error.message);
          throw error;
        }
      }) as never,
    );
  }

  tool(
    "get_site_overview",
    {
      title: "Vue d'ensemble du site",
      kind: "read",
      input: {},
      description:
        "À appeler en premier. Renvoie l'état du site : blocs de l'accueil dans l'ordre avec leur visibilité, sections de texte modifiables, pôles (slug, titres), jours du programme, nombre de photos et de messages non lus.",
    },
    async (_args, grant) => {
      const overview = await api<{poles: {path: string}[]} & Record<string, unknown>>(grant, "GET", "overview");
      return {
        ...overview,
        site: pages("/"),
        poles: overview.poles.map((pole) => ({...pole, ...pages(pole.path)})),
      };
    },
  );

  tool(
    "get_section",
    {
      title: "Lire une section de texte",
      kind: "read",
      input: {section: z.enum(sectionIds).describe("Identifiant de la section, donné par get_site_overview.")},
      description:
        "Renvoie le contenu actuel d'une section en français (fr) et en anglais (en). À lire avant toute modification de cette section.",
    },
    async ({section}, grant) => api(grant, "GET", `sections/${section}`),
  );

  for (const section of sections) {
    tool(
      section.tool,
      {title: section.title, kind: "write", input: localeInputs(section.fields), description: `${section.about} ${updateRules}`},
      async (args, grant) => api(grant, "PATCH", `sections/${section.id}`, patchBody(args as Patch)),
    );
  }

  const slug = z.string().min(1).describe("Slug du pôle, donné par get_site_overview (ex. reveil-cognitif).");
  const position = z.number().int().min(1).describe("Nouvelle position, 1 pour la première.");

  tool(
    "get_pole",
    {title: "Lire une fiche pôle", kind: "read", input: {slug}, description: "Renvoie une fiche pôle complète en français et en anglais, avec son adresse publique."},
    async ({slug: value}, grant) => {
      const pole = await api<{path: string} & Record<string, unknown>>(grant, "GET", `poles/${encodeURIComponent(value)}`);
      return {...pole, ...pages(pole.path)};
    },
  );

  tool(
    "create_pole",
    {
      title: "Créer un pôle",
      kind: "write",
      input: {...localeInputs(poleSchema), position: position.optional()},
      description:
        "Crée une fiche pôle, visible aussitôt sur l'accueil et à son adresse. Le titre français est obligatoire. Sans slug, l'adresse est tirée du titre français. Sans position, le pôle va à la fin.",
    },
    async ({position: wanted, ...args}, grant) => {
      if (!args.fr?.title) throw new UserError("Indiquez au moins le titre français (fr.title).");
      const created = await api<{slug: string; warnings: string[]}>(grant, "POST", "poles", {...patchBody(args as Patch), position: wanted});
      return {...created, ...pages(`/poles/${created.slug}`)};
    },
  );

  tool(
    "update_pole",
    {
      title: "Modifier une fiche pôle",
      kind: "write",
      input: {slug, ...localeInputs(poleSchema)},
      description: `Modifie une fiche pôle. Changer fr.slug change l'adresse de la page ; l'ancienne adresse redirige vers la nouvelle. ${updateRules}`,
    },
    async ({slug: value, ...args}, grant) => {
      const saved = await api<{slug: string; warnings: string[]}>(grant, "PATCH", `poles/${encodeURIComponent(value)}`, patchBody(args as Patch));
      return {...saved, ...pages(`/poles/${saved.slug}`)};
    },
  );

  tool(
    "move_pole",
    {title: "Déplacer un pôle", kind: "write", input: {slug, position}, description: "Change la place d'un pôle dans la liste de l'accueil et dans la navigation entre fiches."},
    async ({slug: value, position: wanted}, grant) => api(grant, "POST", `poles/${encodeURIComponent(value)}/move`, {position: wanted}),
  );

  tool(
    "delete_pole",
    {
      title: "Supprimer un pôle",
      kind: "delete",
      input: {slug},
      description:
        "Supprime une fiche pôle dans les deux langues. Sa page disparaît du site. Irréversible : demandez confirmation à l'utilisateur avant d'appeler cet outil.",
    },
    async ({slug: value}, grant) => api(grant, "DELETE", `poles/${encodeURIComponent(value)}`),
  );

  const day = z.number().int().min(1).describe("Numéro du jour dans le programme, 1 pour le premier.");

  tool(
    "get_programme",
    {title: "Lire le programme", kind: "read", input: {}, description: "Renvoie les textes de la page programme et tous les jours, en français et en anglais."},
    async (_args, grant) => {
      const [page, days] = await Promise.all([api(grant, "GET", "sections/programme"), api(grant, "GET", "days")]);
      return {page, ...days, ...pages("/programme")};
    },
  );

  tool(
    "add_programme_day",
    {
      title: "Ajouter un jour au programme",
      kind: "write",
      input: {...localeInputs(daySchema), position: position.optional()},
      description: "Ajoute un jour au programme, à la fin ou à la position donnée. Le titre français est obligatoire.",
    },
    async ({position: wanted, ...args}, grant) => {
      if (!args.fr?.title) throw new UserError("Indiquez au moins le titre français (fr.title).");
      return api(grant, "POST", "days", {...patchBody(args as Patch), position: wanted});
    },
  );

  tool(
    "update_programme_day",
    {title: "Modifier un jour du programme", kind: "write", input: {day, ...localeInputs(daySchema)}, description: `Modifie un jour du programme. ${updateRules}`},
    async ({day: number, ...args}, grant) => api(grant, "PATCH", `days/${number}`, patchBody(args as Patch)),
  );

  tool(
    "move_programme_day",
    {title: "Déplacer un jour du programme", kind: "write", input: {day, position}, description: "Change la place d'un jour dans le programme. Les repères comme « Jour 3 » ne changent pas : mettez-les à jour ensuite si besoin."},
    async ({day: number, position: wanted}, grant) => api(grant, "POST", `days/${number}/move`, {position: wanted}),
  );

  tool(
    "delete_programme_day",
    {
      title: "Supprimer un jour du programme",
      kind: "delete",
      input: {day},
      description: "Supprime un jour du programme dans les deux langues. Irréversible : demandez confirmation à l'utilisateur avant d'appeler cet outil.",
    },
    async ({day: number}, grant) => api(grant, "DELETE", `days/${number}`),
  );

  const block = z.enum(homeBlocks).describe("Bloc de l'accueil.");

  tool(
    "move_home_block",
    {title: "Déplacer un bloc de l'accueil", kind: "write", input: {block, position}, description: "Change la place d'un bloc sur l'accueil. Le haut de page reste toujours en premier. Les fonds clairs alternent seuls."},
    async ({block: id, position: wanted}, grant) => api(grant, "POST", `blocks/${id}/move`, {position: wanted}),
  );

  tool(
    "set_home_block_visibility",
    {
      title: "Afficher ou masquer un bloc",
      kind: "write",
      input: {block, visible: z.boolean().describe("true pour afficher, false pour masquer.")},
      description:
        "Affiche ou masque un bloc de l'accueil. Un bloc masqué garde son contenu. Masquer « contact » retire aussi le bouton du haut de page. Demandez confirmation avant de masquer un bloc.",
    },
    async ({block: id, visible}, grant) => api(grant, "PATCH", `blocks/${id}`, {visible}),
  );

  tool(
    "list_photos",
    {title: "Lister les photos", kind: "read", input: {}, description: "Renvoie l'album : identifiant, adresse, emplacements où la photo est utilisée, textes alternatifs et point de cadrage."},
    async (_args, grant) => {
      const album = await api<{photos: {path: string}[]}>(grant, "GET", "photos");
      return {photos: album.photos.map(({path, ...photo}) => ({...photo, url: site(path)}))};
    },
  );

  const replace = photoIdSchema.optional().describe("Identifiant d'une photo de l'album à remplacer partout où elle est utilisée. Absent : nouvelle photo.");

  tool(
    "create_photo_upload_link",
    {
      title: "Créer un lien d'envoi de photo",
      kind: "write",
      input: {replace_photo_id: replace},
      description:
        "Pour une photo que l'utilisateur a sur son ordinateur ou son téléphone : crée un lien personnel à ouvrir dans son navigateur (usage unique, une heure). Donnez-lui le lien, puis suivez l'envoi avec get_photo_upload. Pour placer la photo, utilisez ensuite l'outil de la section (champ photoId).",
    },
    async ({replace_photo_id}, grant) => {
      const link = await createUploadLink(grant, replace_photo_id ?? null);
      return {upload_url: link.url, upload_id: link.uploadId, expires_in_minutes: 60};
    },
  );

  tool(
    "get_photo_upload",
    {title: "Suivre un envoi de photo", kind: "read", input: {upload_id: z.string().min(1)}, description: "Indique si la photo du lien d'envoi est arrivée (waiting, done, failed) et donne son identifiant dans l'album."},
    async ({upload_id}, grant) => {
      const status = await uploadStatus(upload_id);
      if (!status || status.grantId !== grant.grantId) throw new UserError("Cet envoi est inconnu ou expiré.");
      return {state: status.state, photo_id: status.photoId ?? null, message: status.message ?? null};
    },
  );

  tool(
    "import_photo_from_url",
    {
      title: "Importer une photo depuis un lien",
      kind: "write",
      input: {url: z.string().url().describe("Lien public direct vers une photo, ou lien de partage Google Drive ou Dropbox."), replace_photo_id: replace},
      description:
        "Ajoute à l'album une photo accessible par un lien public (8 Mo au plus, JPG, PNG ou WebP), ou remplace une photo existante. N'utilisez que des photos fournies par l'utilisateur.",
    },
    async ({url, replace_photo_id}, grant) => {
      const photoId = await storePhoto(grant, await downloadImage(url), replace_photo_id ?? null);
      return {photo_id: photoId};
    },
  );

  tool(
    "update_photo_details",
    {
      title: "Modifier le texte alternatif ou le cadrage",
      kind: "write",
      input: {
        photo_id: photoIdSchema,
        alt_fr: z.string().max(300).optional().describe("Description de la photo en français, pour les lecteurs d'écran."),
        alt_en: z.string().max(300).optional().describe("Description de la photo en anglais."),
        focus_x: z.number().min(0).max(100).optional().describe("Point qui reste visible au recadrage, en % depuis la gauche."),
        focus_y: z.number().min(0).max(100).optional().describe("Point qui reste visible au recadrage, en % depuis le haut."),
      },
      description: "Change le texte alternatif d'une photo ou le point qui reste visible quand elle est recadrée. Les champs absents ne changent pas.",
    },
    async ({photo_id, alt_fr, alt_en, focus_x, focus_y}, grant) =>
      api(grant, "PATCH", `photos/${photo_id}`, {altFr: alt_fr, altEn: alt_en, focusX: focus_x, focusY: focus_y}),
  );

  tool(
    "delete_photo",
    {
      title: "Supprimer une photo",
      kind: "delete",
      input: {photo_id: photoIdSchema},
      description:
        "Supprime une photo de l'album et la retire de tous ses emplacements, qui affichent alors un cadre vide. Irréversible : demandez confirmation à l'utilisateur avant d'appeler cet outil.",
    },
    async ({photo_id}, grant) => api(grant, "DELETE", `photos/${photo_id}`),
  );

  tool(
    "list_messages",
    {
      title: "Lister les messages du formulaire",
      kind: "read",
      input: {unread_only: z.boolean().optional().describe("true pour ne voir que les messages non lus.")},
      description: "Renvoie les demandes reçues par le formulaire de contact, les plus récentes d'abord, avec un extrait du message.",
    },
    async ({unread_only}, grant) => api(grant, "GET", unread_only ? "messages?unread=1" : "messages"),
  );

  tool(
    "read_message",
    {title: "Lire un message", kind: "write", input: {message_id: z.string().min(1)}, description: "Renvoie un message complet du formulaire et le marque comme lu, comme dans l'administration."},
    async ({message_id}, grant) => {
      const message = await api(grant, "GET", `messages/${encodeURIComponent(message_id)}`);
      await api(grant, "POST", `messages/${encodeURIComponent(message_id)}/read`);
      return message;
    },
  );
}
