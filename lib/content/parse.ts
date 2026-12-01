import {homeBlockIds, type Catalog, type Chrome, type Day, type HomeBlock, type Phase, type Pole, type Session, type TeamMember} from "@/content/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown) {
  return typeof value === "string" ? value : null;
}

function photo(value: unknown) {
  if (value === null) return null;
  return typeof value === "string" && value.length > 0 ? value : null;
}

function strings(value: unknown) {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) return null;
  return value;
}

export function parseCatalog(value: unknown): Catalog | null {
  if (!isRecord(value)) return null;
  const meta = recordStrings(value.meta, [
    "siteName",
    "homeTitle",
    "homeDescription",
    "programmeTitle",
    "programmeDescription",
  ]);
  const heroBase = recordStrings(value.hero, ["title", "lede", "primary", "secondary", "photoCaption"]);
  const facts = isRecord(value.hero) ? strings(value.hero.facts) : null;
  const stats = objects(value.stats, ["value", "label"]);
  const method = parseMethod(value.method);
  const polesSection = recordStrings(value.polesSection, ["title", "lede", "more"]);
  const stay = parseStay(value.stay);
  const technology = parseTechnology(value.technology);
  const tunisia = parseTunisia(value.tunisia);
  const trust = parseTrust(value.trust);
  const team = parseTeam(value.team);
  const contactBase = isRecord(value.contact) ? recordStrings(value.contact, ["title", "lede"]) : null;
  const contactPoints = isRecord(value.contact) ? strings(value.contact.points) : null;
  const programme = recordStrings(value.programme, [
    "back",
    "kicker",
    "title",
    "lede",
    "morning",
    "afternoon",
    "close",
  ]);
  const polePage = recordStrings(value.polePage, [
    "back",
    "index",
    "sessions",
    "brings",
    "staff",
    "capacity",
    "others",
  ]);
  const poles = parsePoles(value.poles);
  const days = parseDays(value.days);

  if (
    !meta ||
    !heroBase ||
    !facts ||
    !stats ||
    !method ||
    !polesSection ||
    !stay ||
    !technology ||
    !tunisia ||
    !trust ||
    !team ||
    !contactBase ||
    !contactPoints ||
    !programme ||
    !polePage ||
    !poles ||
    !days ||
    !isRecord(value.hero)
  ) {
    return null;
  }

  return {
    meta,
    blocks: parseBlocks(value.blocks),
    hero: {...heroBase, facts, photoId: photo(value.hero.photoId)},
    stats,
    method,
    polesSection,
    stay,
    technology,
    tunisia,
    trust,
    team,
    contact: {...contactBase, points: contactPoints},
    programme,
    polePage,
    poles,
    days,
  };
}

export function parseChrome(value: unknown): Chrome | null {
  if (!isRecord(value)) return null;
  const a11y = recordStrings(value.a11y, ["skip", "language"]);
  const nav = recordStrings(value.nav, [
    "method",
    "poles",
    "stay",
    "tunisia",
    "team",
    "contact",
    "open",
    "close",
  ]);
  const footer = recordStrings(value.footer, [
    "tagline",
    "stay",
    "programme",
    "poles",
    "tunisia",
    "team",
    "contact",
    "phone",
    "email",
    "languages",
    "frame",
    "frameBody",
    "rights",
  ]);
  const form = recordStrings(value.form, [
    "name",
    "namePlaceholder",
    "email",
    "emailPlaceholder",
    "phone",
    "phonePlaceholder",
    "about",
    "self",
    "parent",
    "couple",
    "message",
    "messagePlaceholder",
    "submit",
    "privacy",
    "success",
    "saveFailed",
    "required",
    "emailInvalid",
    "phoneInvalid",
  ]);
  if (!a11y || !nav || !footer || !form) return null;
  return {a11y, nav, footer, form};
}

function recordStrings<K extends string>(value: unknown, keys: K[]) {
  if (!isRecord(value)) return null;
  const result = {} as Record<K, string>;
  for (const key of keys) {
    const item = str(value[key]);
    if (item === null) return null;
    result[key] = item;
  }
  return result;
}

function objects<K extends string>(value: unknown, keys: K[]) {
  if (!Array.isArray(value)) return null;
  const items: Record<K, string>[] = [];
  for (const item of value) {
    const parsed = recordStrings(item, keys);
    if (!parsed) return null;
    items.push(parsed);
  }
  return items;
}

function parseBlocks(value: unknown): HomeBlock[] {
  const stored = Array.isArray(value) ? value.filter(isRecord) : [];
  const blocks: HomeBlock[] = [];
  for (const item of stored) {
    const id = homeBlockIds.find((known) => known === item.id);
    if (!id || blocks.some((block) => block.id === id)) continue;
    blocks.push({id, visible: item.visible !== false});
  }
  for (const id of homeBlockIds) {
    if (!blocks.some((block) => block.id === id)) blocks.push({id, visible: true});
  }
  return blocks;
}

function parseMethod(value: unknown) {
  const base = recordStrings(value, [
    "title",
    "lede",
    "arrivalLabel",
    "arrival",
    "departureLabel",
    "departure",
    "capacitiesTitle",
    "capacitiesLede",
  ]);
  const capacities = isRecord(value) ? objects(value.capacities, ["title", "detail"]) : null;
  if (!base || !capacities) return null;
  return {...base, capacities};
}

function parseStay(value: unknown) {
  const base = recordStrings(value, ["title", "lede", "detail"]);
  if (!base || !isRecord(value) || !Array.isArray(value.phases)) return null;
  const phases: Phase[] = [];
  for (const item of value.phases) {
    const phase = recordStrings(item, ["label", "title", "body"]);
    if (!phase) return null;
    phases.push(phase);
  }
  return {...base, phases};
}

function parseTechnology(value: unknown) {
  const base = recordStrings(value, ["title", "lede", "photoCaption"]);
  const tools = isRecord(value) ? objects(value.tools, ["title", "body"]) : null;
  if (!base || !tools || !isRecord(value)) return null;
  return {...base, tools, photoId: photo(value.photoId)};
}

function parseTunisia(value: unknown) {
  const base = recordStrings(value, ["title", "lede"]);
  const points = isRecord(value) ? objects(value.points, ["title", "body"]) : null;
  if (!base || !points || !isRecord(value) || !Array.isArray(value.photos)) return null;
  const photos: {photoId: string | null; caption: string}[] = [];
  for (const item of value.photos) {
    if (!isRecord(item) || typeof item.caption !== "string") return null;
    photos.push({caption: item.caption, photoId: photo(item.photoId)});
  }
  return {...base, points, photos};
}

function parseTrust(value: unknown) {
  const base = recordStrings(value, ["title", "lede", "photoCaption", "portrait"]);
  const points = isRecord(value) ? objects(value.points, ["title", "body"]) : null;
  if (!base || !points || !isRecord(value)) return null;
  return {...base, points, photoId: photo(value.photoId)};
}

function parseTeam(value: unknown) {
  const base = recordStrings(value, ["title", "lede"]);
  if (!base || !isRecord(value) || !Array.isArray(value.members)) return null;
  const members: TeamMember[] = [];
  for (const item of value.members) {
    const member = recordStrings(item, ["name", "role"]);
    if (!member || !isRecord(item)) return null;
    members.push({...member, photoId: photo(item.photoId)});
  }
  return {...base, members};
}

function parsePoles(value: unknown) {
  if (!Array.isArray(value)) return null;
  const poles: Pole[] = [];
  for (const item of value) {
    const base = recordStrings(item, [
      "slug",
      "title",
      "lede",
      "outcome",
      "staff",
      "capacity",
      "photoCaption",
    ]);
    if (!base || !isRecord(item) || !Array.isArray(item.sessions)) return null;
    const sessions: Session[] = [];
    for (const session of item.sessions) {
      const parsed = recordStrings(session, ["title", "body"]);
      if (!parsed) return null;
      sessions.push(parsed);
    }
    const formerSlugs = strings(item.formerSlugs) ?? [];
    poles.push({...base, sessions, photoId: photo(item.photoId), formerSlugs});
  }
  return poles;
}

function parseDays(value: unknown) {
  if (!Array.isArray(value)) return null;
  const days: Day[] = [];
  for (const item of value) {
    const day = recordStrings(item, ["label", "title", "morning", "afternoon"]);
    if (!day) return null;
    days.push(day);
  }
  return days;
}
