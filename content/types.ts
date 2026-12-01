export const poleSlugs = [
  "reveil-cognitif",
  "equilibre-mobilite",
  "assiette-longevite",
  "serenite-sommeil",
  "culture-recit-de-vie",
] as const;

export type PoleSlug = (typeof poleSlugs)[number];

export const mediaIds = [
  "hero-coast",
  "biofeedback",
  "medina",
  "table",
  "pines",
  "doctor",
  "pole-cognitive",
  "pole-mobility",
  "pole-nutrition",
  "pole-calm",
  "pole-culture",
  "team-chenik",
  "team-neuro",
  "team-physio",
  "team-nutrition",
  "team-sophro",
  "team-biographer",
] as const;

export type MediaId = (typeof mediaIds)[number];

export const homeBlockIds = ["method", "poles", "stay", "tunisia", "trust", "contact"] as const;

export type HomeBlockId = (typeof homeBlockIds)[number];

export const homeAnchors: Record<HomeBlockId, string> = {
  method: "science",
  poles: "poles",
  stay: "sejour",
  tunisia: "tunisie",
  trust: "equipe",
  contact: "contact",
};

export type HomeBlock = {
  id: HomeBlockId;
  visible: boolean;
};

export type Photo = {
  src: string;
  alt: string;
  position: string;
};

export type Session = {
  title: string;
  body: string;
};

export type Day = {
  label: string;
  title: string;
  morning: string;
  afternoon: string;
};

export type Fact = {
  value: string;
  label: string;
};

export type Phase = {
  label: string;
  title: string;
  body: string;
};

export type SourcePole = {
  slug: PoleSlug;
  title: string;
  lede: string;
  sessions: Session[];
  outcome: string;
  staff: string;
  capacity: string;
  photoCaption: string;
  mediaId: MediaId;
};

export type Pole = {
  slug: string;
  title: string;
  lede: string;
  sessions: Session[];
  outcome: string;
  staff: string;
  capacity: string;
  photoCaption: string;
  photoId: string | null;
  formerSlugs: string[];
};

export type SourceTeamMember = {
  name: string;
  role: string;
  mediaId: MediaId;
};

export type TeamMember = {
  name: string;
  role: string;
  photoId: string | null;
};

type Meta = {
  siteName: string;
  homeTitle: string;
  homeDescription: string;
  programmeTitle: string;
  programmeDescription: string;
};

type Method = {
  title: string;
  lede: string;
  arrivalLabel: string;
  arrival: string;
  departureLabel: string;
  departure: string;
  capacitiesTitle: string;
  capacitiesLede: string;
  capacities: {title: string; detail: string}[];
};

type Programme = {
  back: string;
  kicker: string;
  title: string;
  lede: string;
  morning: string;
  afternoon: string;
  close: string;
};

type PolePage = {
  back: string;
  index: string;
  sessions: string;
  brings: string;
  staff: string;
  capacity: string;
  others: string;
};

export type SourceCatalog = {
  meta: Meta;
  hero: {
    facts: string[];
    title: string;
    lede: string;
    primary: string;
    secondary: string;
    photoCaption: string;
  };
  stats: Fact[];
  method: Method;
  polesSection: {
    title: string;
    lede: string;
    more: string;
  };
  stay: {
    title: string;
    lede: string;
    detail: string;
    phases: Phase[];
  };
  technology: {
    title: string;
    lede: string;
    photoCaption: string;
    tools: {title: string; body: string}[];
  };
  tunisia: {
    title: string;
    lede: string;
    points: {title: string; body: string}[];
    photos: {mediaId: MediaId; caption: string}[];
  };
  trust: {
    title: string;
    lede: string;
    points: {title: string; body: string}[];
    photoCaption: string;
    portrait: string;
  };
  team: {
    title: string;
    lede: string;
    members: SourceTeamMember[];
  };
  contact: {
    title: string;
    lede: string;
    points: string[];
  };
  programme: Programme;
  polePage: PolePage;
  poles: SourcePole[];
  days: Day[];
};

export type Catalog = {
  meta: Meta;
  blocks: HomeBlock[];
  hero: {
    facts: string[];
    title: string;
    lede: string;
    primary: string;
    secondary: string;
    photoCaption: string;
    photoId: string | null;
  };
  stats: Fact[];
  method: Method;
  polesSection: {
    title: string;
    lede: string;
    more: string;
  };
  stay: {
    title: string;
    lede: string;
    detail: string;
    phases: Phase[];
  };
  technology: {
    title: string;
    lede: string;
    photoCaption: string;
    photoId: string | null;
    tools: {title: string; body: string}[];
  };
  tunisia: {
    title: string;
    lede: string;
    points: {title: string; body: string}[];
    photos: {photoId: string | null; caption: string}[];
  };
  trust: {
    title: string;
    lede: string;
    points: {title: string; body: string}[];
    photoCaption: string;
    portrait: string;
    photoId: string | null;
  };
  team: {
    title: string;
    lede: string;
    members: TeamMember[];
  };
  contact: {
    title: string;
    lede: string;
    points: string[];
  };
  programme: Programme;
  polePage: PolePage;
  poles: Pole[];
  days: Day[];
};

export type Chrome = {
  a11y: {
    skip: string;
    language: string;
  };
  nav: {
    method: string;
    poles: string;
    stay: string;
    tunisia: string;
    team: string;
    contact: string;
    open: string;
    close: string;
  };
  footer: {
    tagline: string;
    stay: string;
    programme: string;
    poles: string;
    tunisia: string;
    team: string;
    contact: string;
    phone: string;
    email: string;
    languages: string;
    frame: string;
    frameBody: string;
    rights: string;
  };
  form: {
    name: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    about: string;
    self: string;
    parent: string;
    couple: string;
    message: string;
    messagePlaceholder: string;
    submit: string;
    privacy: string;
    success: string;
    saveFailed: string;
    required: string;
    emailInvalid: string;
    phoneInvalid: string;
  };
};
