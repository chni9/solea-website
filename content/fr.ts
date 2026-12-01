import type {SourceCatalog} from "./types";

export const fr: SourceCatalog = {
  meta: {
    siteName: "Soléa Longevity",
    homeTitle: "Cure de 12 jours en Tunisie",
    homeDescription:
      "Bilan gériatrique à l'arrivée, cinq pôles de soin chaque jour, résultats chiffrés au départ. Dès 65 ans.",
    programmeTitle: "Programme des 12 jours",
    programmeDescription:
      "Matinées consacrées au corps, après-midis au réveil cognitif et à la culture tunisienne.",
  },
  hero: {
    facts: ["Tunisie", "12 jours", "Dès 65 ans"],
    title: "Douze jours en Tunisie pour un réveil cognitif et physique",
    lede: "Bilan gériatrique à l'arrivée, cinq pôles de soin chaque jour, résultats chiffrés au départ.",
    primary: "Recevoir le programme",
    secondary: "Le programme",
    photoCaption: "Les Orangers, Hammamet",
  },
  stats: [
    {value: "12 jours", label: "Séjour en Tunisie"},
    {value: "Dès 65 ans", label: "Séjour conçu pour les seniors"},
    {value: "5 pôles", label: "Corps, mémoire, culture"},
    {value: "2 bilans", label: "Jour 2 et jour 11"},
  ],
  method: {
    title: "Un cadre médical, appliqué à la lettre",
    lede: "Soléa suit la stratégie ICOPE de l'Organisation mondiale de la santé : surveiller les capacités intrinsèques de la personne de plus de 65 ans, et les entretenir par l'activité quotidienne.",
    arrivalLabel: "Jour 2",
    arrival: "Évaluation gériatrique complète sur échelles internationales.",
    departureLabel: "Jour 11",
    departure: "Bilan de sortie chiffré, remis par écrit au médecin traitant.",
    capacitiesTitle: "Les cinq capacités suivies",
    capacitiesLede:
      "Chaque marche correspond à une capacité mesurée au jour 2, travaillée pendant le séjour, mesurée à nouveau au jour 11.",
    capacities: [
      {title: "Cognition", detail: "Mémoire, attention, vitesse"},
      {title: "Mobilité", detail: "Force, équilibre, marche"},
      {title: "Nutrition", detail: "Apports, masse musculaire"},
      {title: "Humeur", detail: "Sommeil, lien social"},
      {title: "Vision et audition", detail: "Repères sensoriels du quotidien"},
    ],
  },
  polesSection: {
    title: "Cinq pôles, deux par jour",
    lede: "Le corps le matin, la mémoire et la culture tunisienne l'après-midi. Chaque pôle est encadré par un praticien dédié.",
    more: "En savoir plus",
  },
  stay: {
    title: "Douze jours, un rythme tenu",
    lede: "Deux temps médicaux encadrent le séjour. Entre les deux, les journées alternent eau, marche, mémoire et découverte du pays.",
    detail: "Détail des 12 jours",
    phases: [
      {
        label: "Jour 1",
        title: "Arrivée",
        body: "Transfert, installation, dîner tunisien de bienvenue.",
      },
      {
        label: "Jour 2",
        title: "Bilan d'entrée",
        body: "Évaluation gériatrique et objectifs personnels.",
      },
      {
        label: "Jours 3-5",
        title: "Mise en rythme",
        body: "Hydrothérapie le matin, réveil cognitif l'après-midi.",
      },
      {
        label: "Jours 6-10",
        title: "Tunisie et technologies",
        body: "Excursion patrimoniale, biofeedback, récit de vie.",
      },
      {
        label: "Jours 11-12",
        title: "Bilan et départ",
        body: "Comparatif chiffré, récit de vie remis en main propre.",
      },
    ],
  },
  technology: {
    title: "Des progrès visibles à l'écran",
    lede: "Deux outils accompagnent le réveil cognitif. Ils produisent des courbes, et ces courbes partent avec vous.",
    photoCaption: "Cohérence cardiaque",
    tools: [
      {
        title: "Cohérence cardiaque",
        body: "Un capteur au doigt affiche votre score en temps réel. La respiration devient visible, donc apprenable.",
      },
      {
        title: "Neurofeedback EEG",
        body: "Un bandeau léger et un jeu de concentration : l'attention se travaille séance après séance.",
      },
    ],
  },
  tunisia: {
    title: "Le pays fait partie du soin",
    lede: "Deux heures et demie de vol depuis Paris, un climat clément toute l'année, et une culture de l'hospitalité qui rend chaque journée simple à vivre.",
    points: [
      {
        title: "Le climat",
        body: "La douceur du littoral tunisien permet la marche et les ateliers en extérieur toute l'année.",
      },
      {
        title: "La table tunisienne",
        body: "Huile d'olive de Sfax, poissons bleus, légumes du marché : la diète méditerranéenne dans sa version locale.",
      },
      {
        title: "Les pinèdes",
        body: "Forêts de pins et d'eucalyptus à quelques minutes de la mer, pour la sylvothérapie encadrée.",
      },
      {
        title: "Le patrimoine",
        body: "Carthage, Sidi Bou Saïd, médina de Tunis : la visite devient un exercice de mémoire et d'orientation.",
      },
    ],
    photos: [
      {mediaId: "medina", caption: "Sidi Bou Saïd"},
      {mediaId: "table", caption: "Table méditerranéenne"},
      {mediaId: "pines", caption: "Marche en pinède"},
    ],
  },
  trust: {
    title: "Nous suivons les protocoles ICOPE de l'OMS",
    lede: "Soléa applique le référentiel de l'Organisation mondiale de la santé pour la prise en charge des personnes de plus de 65 ans, du bilan d'entrée jusqu'aux recommandations écrites du départ.",
    points: [
      {
        title: "Cadre médical",
        body: "Une équipe expérimentée depuis des dizaines d'années dans la prise en charge des personnes âgées, en Tunisie et en France.",
      },
      {
        title: "Évaluation",
        body: "Une évaluation fondée sur des standards internationaux et des scores chiffrés, reprise à l'identique au jour 2 et au jour 11.",
      },
      {
        title: "Restitution des capacités",
        body: "La stimulation et l'activation des capacités intrinsèques restituent de l'autonomie : une approche de prévention au cœur de la méthode ICOPE.",
      },
    ],
    photoCaption: "Dr Lamia Chenik",
    portrait:
      "Dr Lamia Chenik, médecin gériatre, conduit les deux bilans et signe les recommandations transmises au médecin traitant.",
  },
  team: {
    title: "Une coordination médicale, cinq spécialités",
    lede: "L'équipe tunisienne accompagne huit curistes au maximum par session.",
    members: [
      {name: "Dr Lamia Chenik", role: "Médecin gériatre, coordination", mediaId: "team-chenik"},
      {name: "Neuropsychologue", role: "Réveil cognitif", mediaId: "team-neuro"},
      {name: "Kinésithérapeute", role: "Équilibre et mobilité", mediaId: "team-physio"},
      {name: "Nutritionniste", role: "Assiette de la longévité", mediaId: "team-nutrition"},
      {name: "Sophrologue", role: "Sérénité et sommeil", mediaId: "team-sophro"},
      {name: "Biographe", role: "Récit de vie", mediaId: "team-biographer"},
    ],
  },
  contact: {
    title: "Recevez le programme et le devis détaillé",
    lede: "Nous répondons sous 48 heures avec le calendrier des prochaines sessions en Tunisie.",
    points: [
      "Entretien individuel avant l'inscription",
      "Suivi médical présent pendant tout le séjour",
      "Résultats mesurables remis par écrit au départ",
    ],
  },
  programme: {
    back: "Accueil",
    kicker: "Programme 12 jours",
    title: "Le déroulé complet de la cure en Tunisie",
    lede: "Matinées consacrées au corps, après-midis au réveil cognitif et à la culture tunisienne. Chaque journée garde un temps libre réel.",
    morning: "Matin",
    afternoon: "Après-midi",
    close: "Recevez le calendrier des prochaines sessions et le devis détaillé.",
  },
  polePage: {
    back: "Les 5 pôles",
    index: "Pôle {current} sur {total}",
    sessions: "Les séances",
    brings: "Ce que vous rapportez",
    staff: "Encadrement",
    capacity: "Capacité suivie",
    others: "Les autres pôles",
  },
  poles: [
    {
      slug: "reveil-cognitif",
      title: "Réveil cognitif",
      lede: "Mémoire, attention et vitesse de traitement se travaillent chaque après-midi, seul et en groupe.",
      sessions: [
        {
          title: "Ateliers mémoire",
          body: "Rappel d'images, listes de courses, itinéraires dans la médina : des exercices tirés du quotidien.",
        },
        {
          title: "Double tâche en marche",
          body: "Marcher et compter, marcher et nommer : la coordination du corps et de la pensée.",
        },
        {
          title: "Neuro-jeux",
          body: "Séances courtes sur tablette, difficulté ajustée séance après séance.",
        },
        {
          title: "Café philosophique et immersion linguistique",
          body: "Une heure de conversation guidée, en français puis en arabe tunisien.",
        },
      ],
      outcome:
        "Un score cognitif au jour 2, un score au jour 11, et une série de dix exercices à poursuivre chez vous.",
      staff: "Neuropsychologue, présente sur les douze jours.",
      capacity: "Cognition : mémoire, attention, vitesse de traitement.",
      photoCaption: "Atelier mémoire",
      mediaId: "pole-cognitive",
    },
    {
      slug: "equilibre-mobilite",
      title: "Équilibre et mobilité",
      lede: "Force, appui et confiance dans la marche se construisent chaque matin, dans l'eau et sur le sable.",
      sessions: [
        {
          title: "Parcours aquatique",
          body: "Bassin chauffé, appuis instables, travail articulaire sans contrainte pour les genoux.",
        },
        {
          title: "Tai-chi et yoga sur chaise",
          body: "Transfert du poids, ancrage du regard, respiration lente.",
        },
        {
          title: "Marche côtière encadrée",
          body: "Quarante minutes sur le littoral, allure mesurée au capteur.",
        },
        {
          title: "Sylvothérapie en pinède",
          body: "Marche lente en forêt de pins, sol irrégulier, attention portée au souffle.",
        },
      ],
      outcome:
        "Vitesse de marche et équilibre unipodal chiffrés, plus un programme d'entretien de vingt minutes par jour.",
      staff: "Kinésithérapeute et ergothérapeute.",
      capacity: "Mobilité : force, équilibre, vitesse de marche.",
      photoCaption: "Parcours aquatique",
      mediaId: "pole-mobility",
    },
    {
      slug: "assiette-longevite",
      title: "Assiette de la longévité",
      lede: "La table tunisienne devient un outil de soin : huile d'olive, poissons bleus, légumes du marché.",
      sessions: [
        {
          title: "Marché avec la nutritionniste",
          body: "Choix des produits de saison, lecture des étiquettes, budget réel.",
        },
        {
          title: "Atelier cuisine",
          body: "Deux recettes par séance, préparées puis partagées à midi.",
        },
        {
          title: "Chrono-nutrition",
          body: "Répartition des protéines sur la journée, hydratation, collation du soir.",
        },
        {
          title: "Neuro-gastronomie",
          body: "Dégustation à l'aveugle : goût, odorat et mémoire sensorielle.",
        },
      ],
      outcome:
        "Un bilan nutritionnel, dix recettes méditerranéennes et une liste de courses adaptée à votre région.",
      staff: "Nutritionniste et chef de l'établissement.",
      capacity: "Nutrition : apports, masse musculaire, hydratation.",
      photoCaption: "Atelier cuisine",
      mediaId: "pole-nutrition",
    },
    {
      slug: "serenite-sommeil",
      title: "Sérénité et sommeil",
      lede: "Respiration, cohérence cardiaque et neurofeedback donnent des repères concrets pour le retour à la maison.",
      sessions: [
        {
          title: "Cohérence cardiaque",
          body: "Capteur au doigt, score affiché en direct, trois séances de six minutes par jour.",
        },
        {
          title: "Neurofeedback EEG",
          body: "Bandeau léger et jeu d'attention : la concentration devient mesurable.",
        },
        {
          title: "Sophrologie",
          body: "Détente guidée en fin d'après-midi, adaptée aux réveils nocturnes.",
        },
        {
          title: "Rituel du soir",
          body: "Lumière, température, horaires : la préparation du sommeil pas à pas.",
        },
      ],
      outcome:
        "Vos courbes de cohérence cardiaque, un protocole de respiration écrit et une routine de coucher.",
      staff: "Sophrologue et praticien biofeedback.",
      capacity: "Humeur : sommeil, lien social, moral.",
      photoCaption: "Chambre vue mer",
      mediaId: "pole-calm",
    },
    {
      slug: "culture-recit-de-vie",
      title: "Culture et récit de vie",
      lede: "Écriture, musique et patrimoine tunisien mobilisent la mémoire ancienne et le plaisir de transmettre.",
      sessions: [
        {
          title: "Atelier récit de vie",
          body: "Une séance par jour avec un biographe : vos souvenirs prennent la forme d'un livre.",
        },
        {
          title: "Excursion patrimoniale",
          body: "Carthage, Sidi Bou Saïd ou la médina de Tunis, avec repérage et orientation.",
        },
        {
          title: "Musicothérapie",
          body: "Écoute active et percussions : rythme, mémoire et coordination.",
        },
        {
          title: "Poterie et arts manuels",
          body: "Terre, peinture, bijoux : la motricité fine au travail.",
        },
      ],
      outcome: "Votre récit de vie relié, remis en main propre le jour du départ.",
      staff: "Biographe, musicothérapeute et guide culturel.",
      capacity: "Vision, audition et lien social.",
      photoCaption: "Ruines de Carthage",
      mediaId: "pole-culture",
    },
  ],
  days: [
    {
      label: "Jour 1",
      title: "Accueil en Tunisie",
      morning: "Transfert depuis l'aéroport de Tunis-Carthage, installation, visite du centre.",
      afternoon:
        "Dîner tunisien de bienvenue et présentation du parcours par le médecin coordinateur.",
    },
    {
      label: "Jour 2",
      title: "Évaluation gériatrique complète",
      morning: "Bilan ICOPE : cognition, mobilité, nutrition, humeur, vision et audition.",
      afternoon: "Mesures de référence au biofeedback et à l'EEG, objectifs personnels par pôle.",
    },
    {
      label: "Jour 3",
      title: "Mise en route",
      morning: "Parcours aquatique et hydrothérapie douce.",
      afternoon: "Atelier mémoire, première séance de cohérence cardiaque.",
    },
    {
      label: "Jour 4",
      title: "Équilibre et écriture",
      morning: "Tai-chi sur chaise, travail de l'appui et du regard.",
      afternoon: "Ouverture de l'atelier récit de vie avec le biographe.",
    },
    {
      label: "Jour 5",
      title: "Table tunisienne",
      morning: "Marche en pinède, sylvothérapie encadrée.",
      afternoon: "Marché puis atelier Assiette de la longévité.",
    },
    {
      label: "Jour 6",
      title: "Excursion en Tunisie",
      morning: "Site patrimonial, marche adaptée, transport climatisé.",
      afternoon: "Déjeuner de terroir puis temps libre à Sidi Bou Saïd.",
    },
    {
      label: "Jours 7 et 8",
      title: "Technologies et attention",
      morning: "Hydrothérapie, renforcement doux, double tâche en marche.",
      afternoon: "Neurofeedback EEG, biofeedback, atelier sérénité.",
    },
    {
      label: "Jours 9 et 10",
      title: "Culture et transmission",
      morning: "Yoga sur chaise, parcours aquatique, marche côtière.",
      afternoon: "Poterie, musicothérapie, café philosophique, immersion linguistique.",
    },
    {
      label: "Jour 11",
      title: "Bilan final chiffré",
      morning: "Reprise des échelles du jour 2, comparatif début et fin de cure.",
      afternoon:
        "Entretien de restitution et recommandations écrites pour le médecin traitant.",
    },
    {
      label: "Jour 12",
      title: "Remise du récit de vie",
      morning: "Petit-déjeuner, remise du récit de vie relié et du bilan graphique.",
      afternoon: "Transfert vers l'aéroport, programme d'entretien en main.",
    },
  ],
};
