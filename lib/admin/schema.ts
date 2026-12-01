import type {HomeBlockId} from "@/content/types";

export type FieldSchema =
  | {
      kind: "text";
      key: string;
      label: string;
      long?: boolean;
      required?: boolean;
      help?: string;
    }
  | {kind: "slug"; key: string; label: string; help: string}
  | {kind: "photo"; key: string; label: string}
  | {kind: "strings"; key: string; label: string; item: string}
  | {
      kind: "list";
      key: string;
      label: string;
      item: string;
      fields: FieldSchema[];
      blank: Record<string, string | null>;
    }
  | {kind: "object"; key: string; title: string; fields: FieldSchema[]};

const text = (
  key: string,
  label: string,
  options?: {long?: boolean; required?: boolean; help?: string},
): FieldSchema => ({kind: "text", key, label, ...options});

export const heroSchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte sous le titre", {long: true}),
  text("primary", "Bouton vers le formulaire", {help: "Par exemple « Recevoir le programme »."}),
  {kind: "photo", key: "photoId", label: "Photo"},
];

export const statsSchema: FieldSchema[] = [
  {
    kind: "list",
    key: "items",
    label: "Chiffres",
    item: "Chiffre",
    blank: {value: "", label: ""},
    fields: [text("value", "Chiffre", {required: true}), text("label", "Précision")],
  },
];

export const methodSchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  text("arrivalLabel", "Repère d'arrivée"),
  text("arrival", "Texte d'arrivée", {long: true}),
  text("departureLabel", "Repère de départ"),
  text("departure", "Texte de départ", {long: true}),
  text("capacitiesTitle", "Titre des capacités"),
  text("capacitiesLede", "Texte des capacités", {long: true}),
  {
    kind: "list",
    key: "capacities",
    label: "Capacités",
    item: "Capacité",
    blank: {title: "", detail: ""},
    fields: [text("title", "Titre"), text("detail", "Détail")],
  },
];

export const polesIntroSchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  text("more", "Lien vers la fiche"),
];

export const staySchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  text("detail", "Bouton vers le programme"),
  {
    kind: "list",
    key: "phases",
    label: "Étapes",
    item: "Étape",
    blank: {label: "", title: "", body: ""},
    fields: [text("label", "Repère"), text("title", "Titre"), text("body", "Texte", {long: true})],
  },
];

export const technologySchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  {
    kind: "list",
    key: "tools",
    label: "Outils",
    item: "Outil",
    blank: {title: "", body: ""},
    fields: [text("title", "Titre"), text("body", "Texte", {long: true})],
  },
];

export const tunisiaSchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  {
    kind: "list",
    key: "points",
    label: "Points",
    item: "Point",
    blank: {title: "", body: ""},
    fields: [text("title", "Titre"), text("body", "Texte", {long: true})],
  },
  {
    kind: "list",
    key: "photos",
    label: "Photos (les deux premières sont affichées)",
    item: "Photo",
    blank: {caption: "", photoId: null},
    fields: [text("caption", "Légende"), {kind: "photo", key: "photoId", label: "Photo"}],
  },
];

export const trustSchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  text("portrait", "Phrase de signature", {long: true}),
  {kind: "photo", key: "photoId", label: "Portrait à côté de la phrase"},
  {
    kind: "list",
    key: "points",
    label: "Points",
    item: "Point",
    blank: {title: "", body: ""},
    fields: [text("title", "Titre"), text("body", "Texte", {long: true})],
  },
];

export const teamSchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  {
    kind: "list",
    key: "members",
    label: "Membres",
    item: "Membre",
    blank: {name: "", role: "", photoId: null},
    fields: [
      text("name", "Nom", {required: true}),
      text("role", "Fonction"),
      {kind: "photo", key: "photoId", label: "Photo"},
    ],
  },
];

export const contactSchema: FieldSchema[] = [
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  {kind: "strings", key: "points", label: "Points", item: "Point"},
];

export const homeMetaSchema: FieldSchema[] = [
  text("siteName", "Nom du site", {required: true}),
  text("homeTitle", "Titre de l'onglet", {required: true}),
  text("homeDescription", "Résumé pour les moteurs de recherche", {long: true}),
];

export const programmeSchema: FieldSchema[] = [
  text("back", "Lien de retour"),
  text("kicker", "Petit titre"),
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  text("morning", "Libellé du matin"),
  text("afternoon", "Libellé de l'après-midi"),
  text("close", "Phrase de fin", {long: true}),
  text("programmeTitle", "Titre de l'onglet", {required: true}),
  text("programmeDescription", "Résumé pour les moteurs de recherche", {long: true}),
];

export const daySchema: FieldSchema[] = [
  text("label", "Repère"),
  text("title", "Titre", {required: true}),
  text("morning", "Matin", {long: true}),
  text("afternoon", "Après-midi", {long: true}),
];

export const polePageSchema: FieldSchema[] = [
  text("back", "Lien de retour"),
  text("index", "Numéro du pôle", {
    help: "Écrivez {current} pour le numéro, et {total} pour le nombre de pôles.",
  }),
  text("sessions", "Titre des séances"),
  text("brings", "Titre de ce qu'on rapporte"),
  text("staff", "Titre de l'encadrement"),
  text("capacity", "Titre de la capacité"),
  text("others", "Titre des autres pôles"),
];

export const poleSchema: FieldSchema[] = [
  {
    kind: "slug",
    key: "slug",
    label: "Adresse de la page",
    help: "Les deux langues utilisent la même adresse. Si vous la changez, les liens déjà partagés ne marcheront plus.",
  },
  text("title", "Titre", {required: true}),
  text("lede", "Texte d'introduction", {long: true}),
  text("outcome", "Ce que vous rapportez", {long: true}),
  text("staff", "Encadrement", {long: true}),
  text("capacity", "Capacité suivie", {long: true}),
  text("photoCaption", "Légende de la photo"),
  {kind: "photo", key: "photoId", label: "Photo"},
  {
    kind: "list",
    key: "sessions",
    label: "Séances",
    item: "Séance",
    blank: {title: "", body: ""},
    fields: [text("title", "Titre"), text("body", "Texte", {long: true})],
  },
];

export const chromeSchema: FieldSchema[] = [
  {
    kind: "object",
    key: "nav",
    title: "Menu",
    fields: [
      text("method", "La méthode"),
      text("poles", "Les 5 pôles"),
      text("stay", "12 jours"),
      text("tunisia", "Tunisie"),
      text("team", "L'équipe"),
      text("contact", "Contact"),
      text("open", "Ouvrir le menu"),
      text("close", "Fermer le menu"),
    ],
  },
  {
    kind: "object",
    key: "a11y",
    title: "Accès",
    fields: [
      text("skip", "Lien pour aller au contenu"),
      text("language", "Nom du choix de langue"),
    ],
  },
  {
    kind: "object",
    key: "footer",
    title: "Pied de page",
    fields: [
      text("tagline", "Phrase sous le logo", {long: true}),
      text("stay", "Titre de la colonne séjour"),
      text("programme", "Lien vers le programme"),
      text("poles", "Lien vers les pôles"),
      text("tunisia", "Lien vers la Tunisie"),
      text("team", "Lien vers l'équipe"),
      text("contact", "Titre de la colonne contact"),
      text("phone", "Téléphone"),
      text("email", "E-mail"),
      text("languages", "Langues des échanges"),
      text("frame", "Titre du cadre"),
      text("frameBody", "Texte du cadre", {long: true}),
      text("rights", "Mentions en bas de page"),
    ],
  },
  {
    kind: "object",
    key: "form",
    title: "Formulaire",
    fields: [
      text("name", "Nom"),
      text("namePlaceholder", "Exemple du nom"),
      text("email", "E-mail"),
      text("emailPlaceholder", "Exemple d'e-mail"),
      text("phone", "Téléphone"),
      text("phonePlaceholder", "Exemple de téléphone"),
      text("about", "Question sur la personne concernée"),
      text("self", "Choix : moi-même"),
      text("parent", "Choix : un parent"),
      text("couple", "Choix : un couple"),
      text("message", "Message"),
      text("messagePlaceholder", "Exemple du message"),
      text("submit", "Bouton d'envoi"),
      text("privacy", "Phrase sous le bouton", {long: true}),
      text("success", "Message après l'envoi", {long: true}),
      text("saveFailed", "Message si l'enregistrement échoue", {long: true}),
      text("required", "Champ manquant"),
      text("emailInvalid", "E-mail invalide"),
      text("phoneInvalid", "Téléphone invalide"),
    ],
  },
];

export const homeSections = [
  {id: "hero", title: "Haut de page", hint: "La photo, le titre et le bouton.", schema: heroSchema},
  {id: "method", title: "La méthode", hint: "Le texte et les six capacités suivies.", schema: methodSchema},
  {id: "stats", title: "Les chiffres", hint: "Les chiffres clés, affichés dans La méthode.", schema: statsSchema},
  {id: "poles", title: "Introduction des pôles", hint: "Le titre du bloc, pas les fiches de chaque pôle.", schema: polesIntroSchema},
  {id: "stay", title: "Le séjour", hint: "Les étapes sur la ligne de temps.", schema: staySchema},
  {id: "tunisia", title: "La Tunisie", hint: "Le pays, les quatre points et deux photos.", schema: tunisiaSchema},
  {id: "trust", title: "La confiance", hint: "Les protocoles ICOPE et le portrait.", schema: trustSchema},
  {id: "technology", title: "Les mesures", hint: "Des progrès mesurés, dans le bloc confiance.", schema: technologySchema},
  {id: "team", title: "L'équipe", hint: "Les personnes, dans le bloc confiance.", schema: teamSchema},
  {id: "contact", title: "Le contact", hint: "Le texte à côté du formulaire.", schema: contactSchema},
  {
    id: "meta",
    title: "Titre de l'onglet",
    hint: "Le nom du site, le titre de l'onglet et le résumé de l'accueil.",
    schema: homeMetaSchema,
  },
] as const;

export const homeBlockSections: Record<HomeBlockId, {title: string; sections: HomeSectionId[]}> = {
  method: {title: "La méthode", sections: ["method", "stats"]},
  poles: {title: "Les pôles", sections: ["poles"]},
  stay: {title: "Le séjour", sections: ["stay"]},
  tunisia: {title: "La Tunisie", sections: ["tunisia"]},
  trust: {title: "Confiance et équipe", sections: ["trust", "technology", "team"]},
  contact: {title: "Le contact", sections: ["contact"]},
};

export type HomeSectionId = (typeof homeSections)[number]["id"];

export function homeSection(id: string) {
  return homeSections.find((section) => section.id === id) ?? null;
}
