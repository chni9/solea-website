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

export type Session = {
  title: string;
  body: string;
};

export type Pole = {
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

export type Day = {
  label: string;
  title: string;
  morning: string;
  afternoon: string;
};

export type TeamMember = {
  name: string;
  role: string;
  mediaId: MediaId;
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

export type Catalog = {
  meta: {
    siteName: string;
    homeTitle: string;
    homeDescription: string;
    programmeTitle: string;
    programmeDescription: string;
  };
  hero: {
    facts: string[];
    title: string;
    lede: string;
    primary: string;
    secondary: string;
    photoCaption: string;
  };
  stats: Fact[];
  method: {
    title: string;
    lede: string;
    arrivalLabel: string;
    arrival: string;
    departureLabel: string;
    departure: string;
    capacitiesTitle: string;
    capacitiesLede: string;
    capacities: { title: string; detail: string }[];
  };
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
    tools: { title: string; body: string }[];
  };
  tunisia: {
    title: string;
    lede: string;
    points: { title: string; body: string }[];
    photos: { mediaId: MediaId; caption: string }[];
  };
  trust: {
    title: string;
    lede: string;
    points: { title: string; body: string }[];
    photoCaption: string;
    portrait: string;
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
  programme: {
    back: string;
    kicker: string;
    title: string;
    lede: string;
    morning: string;
    afternoon: string;
    close: string;
  };
  polePage: {
    back: string;
    index: string;
    sessions: string;
    brings: string;
    staff: string;
    capacity: string;
    others: string;
  };
  poles: Pole[];
  days: Day[];
};
