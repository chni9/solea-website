import {homeBlockIds} from "@/content/types";
import {aboutLabel} from "@/lib/contact/labels";
import {countUnread, getMessage, listMessages, markMessageRead, type ContactMessage} from "@/lib/contact/store";
import {readDocuments, type PhotoRow} from "@/lib/content/store";
import {photoUsages} from "@/lib/content/usages";
import {readImage} from "@/lib/media/files";
import {
  addPhoto,
  blockId,
  checkAdminPassword,
  createDay,
  createPole,
  deleteDay,
  deletePole,
  failed,
  moveBlock,
  moveDay,
  movePole,
  passwordEpoch,
  patchSection,
  readSlice,
  removePhoto,
  replacePhotoFile,
  setBlockVisible,
  unavailable,
  updatePhoto,
  type Outcome,
  type SlicePatch,
} from "./operations";
import {homeBlockSections, homeSections} from "./schema";
import {apiEnabled, readServiceToken, type ServiceAudience} from "./service-token";

type Params = Record<string, string>;
type Context = {request: Request; params: Params};
type Route = {method: string; path: string; audience: ServiceAudience; handle: (context: Context) => Promise<Response>};

class Unavailable extends Error {}

const sections = [
  ...homeSections.map(({id, title, hint}) => ({id, title, hint, page: "accueil"})),
  {id: "programme", title: "Page du programme", hint: "Titres, introduction et phrase de fin de la page programme.", page: "programme"},
  {id: "polePage", title: "Libellés des fiches pôles", hint: "Les intitulés communs à toutes les fiches pôles.", page: "pôles"},
  {id: "chrome", title: "Menu, pied de page et formulaire", hint: "Les textes communs à toutes les pages.", page: "toutes"},
] as const;

const sectionIds = new Set<string>(sections.map((section) => section.id));

const routes: Route[] = [
  {method: "POST", path: "login", audience: "solea-login", handle: login},
  {method: "GET", path: "overview", audience: "solea-admin", handle: overview},
  {method: "GET", path: "sections/:id", audience: "solea-admin", handle: getSection},
  {method: "PATCH", path: "sections/:id", audience: "solea-admin", handle: patchSectionRoute},
  {method: "GET", path: "poles/:slug", audience: "solea-admin", handle: getPole},
  {method: "POST", path: "poles", audience: "solea-admin", handle: createPoleRoute},
  {method: "PATCH", path: "poles/:slug", audience: "solea-admin", handle: patchPole},
  {method: "DELETE", path: "poles/:slug", audience: "solea-admin", handle: deletePoleRoute},
  {method: "POST", path: "poles/:slug/move", audience: "solea-admin", handle: movePoleRoute},
  {method: "GET", path: "days", audience: "solea-admin", handle: listDays},
  {method: "POST", path: "days", audience: "solea-admin", handle: createDayRoute},
  {method: "PATCH", path: "days/:number", audience: "solea-admin", handle: patchDay},
  {method: "DELETE", path: "days/:number", audience: "solea-admin", handle: deleteDayRoute},
  {method: "POST", path: "days/:number/move", audience: "solea-admin", handle: moveDayRoute},
  {method: "PATCH", path: "blocks/:id", audience: "solea-admin", handle: patchBlock},
  {method: "POST", path: "blocks/:id/move", audience: "solea-admin", handle: moveBlockRoute},
  {method: "GET", path: "photos", audience: "solea-admin", handle: listPhotos},
  {method: "POST", path: "photos", audience: "solea-admin", handle: uploadPhoto},
  {method: "PUT", path: "photos/:id/file", audience: "solea-admin", handle: replacePhotoRoute},
  {method: "PATCH", path: "photos/:id", audience: "solea-admin", handle: patchPhoto},
  {method: "DELETE", path: "photos/:id", audience: "solea-admin", handle: deletePhotoRoute},
  {method: "GET", path: "messages", audience: "solea-admin", handle: listMessagesRoute},
  {method: "GET", path: "messages/:id", audience: "solea-admin", handle: getMessageRoute},
  {method: "POST", path: "messages/:id/read", audience: "solea-admin", handle: readMessageRoute},
];

export async function handleAdminApi(request: Request, segments: string[]): Promise<Response> {
  if (!apiEnabled()) return json({error: "L'accès des assistants n'est pas activé sur ce site."}, 503);
  const match = matchRoute(request.method, segments);
  if (!match) return json({error: "Cette route n'existe pas."}, 404);
  const claims = readServiceToken(request.headers.get("authorization"), match.route.audience);
  if (!claims) return json({error: "Accès refusé."}, 401);
  try {
    if (match.route.audience === "solea-admin") {
      const epoch = await passwordEpoch();
      if (!epoch) return json({error: unavailable}, 503);
      if (claims.epoch !== epoch) {
        return json(
          {error: "Le mot de passe de l'administration a changé. Reconnectez l'assistant.", code: "password_changed"},
          401,
        );
      }
    }
    return await match.route.handle({request, params: match.params});
  } catch (error) {
    if (error instanceof Unavailable) return json({error: unavailable}, 503);
    console.error(error);
    return json({error: failed}, 500);
  }
}

function matchRoute(method: string, segments: string[]) {
  for (const route of routes) {
    if (route.method !== method) continue;
    const parts = route.path.split("/");
    if (parts.length !== segments.length) continue;
    const params: Params = {};
    const matches = parts.every((part, index) => {
      if (part.startsWith(":")) {
        params[part.slice(1)] = segments[index];
        return true;
      }
      return part === segments[index];
    });
    if (matches) return {route, params};
  }
  return null;
}

function json(body: unknown, status = 200) {
  return Response.json(body, {status, headers: {"Cache-Control": "no-store"}});
}

function reply(outcome: Outcome, body: Record<string, unknown> = {}) {
  if (!outcome.ok) return json({error: outcome.error}, outcome.status);
  return json({ok: true, ...body});
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body = (await request.json().catch(() => null)) as unknown;
  return typeof body === "object" && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
}

function slicePatch(body: Record<string, unknown>): SlicePatch {
  return {fr: body.fr ?? undefined, en: body.en ?? undefined};
}

function position(body: Record<string, unknown>) {
  const value = Number(body.position);
  return Number.isInteger(value) ? value - 1 : Number.NaN;
}

function dayIndex(params: Params) {
  const value = Number(params.number);
  return Number.isInteger(value) ? value - 1 : -1;
}

async function documents() {
  const data = await readDocuments();
  if (!data) throw new Unavailable();
  return data;
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

const photoMissing = () => json({error: "Cette photo n'est plus dans l'album."}, 404);
const messageMissing = () => json({error: "Ce message n'existe pas."}, 404);

async function login({request}: Context) {
  const body = await readJson(request);
  const checked = await checkAdminPassword(typeof body.password === "string" ? body.password : "");
  return checked.ok ? json({ok: true, epoch: checked.epoch}) : json({error: checked.error}, checked.status);
}

async function overview() {
  const data = await readDocuments();
  if (!data) return json({error: unavailable}, 503);
  return json({
    homeBlocks: data.fr.blocks.map((block, index) => ({
      id: block.id,
      title: homeBlockSections[block.id].title,
      position: index + 1,
      visible: block.visible,
      sections: homeBlockSections[block.id].sections,
    })),
    sections,
    poles: data.fr.poles.map((pole, index) => ({
      position: index + 1,
      slug: pole.slug,
      title: pole.title,
      titleEn: data.en.poles[index]?.title ?? "",
      path: `/poles/${pole.slug}`,
    })),
    days: data.fr.days.map((day, index) => ({number: index + 1, label: day.label, title: day.title})),
    photos: data.photos.length,
    unreadMessages: await countUnread(),
    blockIds: homeBlockIds,
  });
}

async function getSection({params}: Context) {
  if (!sectionIds.has(params.id)) return json({error: "Cette section n'existe pas."}, 404);
  const data = await documents();
  const slice = readSlice(data, params.id, "");
  if (!slice) return json({error: "Cette section n'existe pas."}, 404);
  const section = sections.find((item) => item.id === params.id);
  return json({id: params.id, title: section?.title, fr: slice.fr, en: slice.en});
}

async function patchSectionRoute({request, params}: Context) {
  if (!sectionIds.has(params.id)) return json({error: "Cette section n'existe pas."}, 404);
  const saved = await patchSection(params.id, "", slicePatch(await readJson(request)));
  return saved.ok ? json({ok: true, warnings: saved.warnings}) : json({error: saved.error}, saved.status);
}

async function getPole({params}: Context) {
  const data = await documents();
  const index = data.fr.poles.findIndex((pole) => pole.slug === params.slug);
  const renamed = data.fr.poles.find((pole) => pole.formerSlugs.includes(params.slug));
  if (index < 0) {
    return json(
      {error: renamed ? `Ce pôle a changé d'adresse : utilisez « ${renamed.slug} ».` : "Ce pôle n'existe pas."},
      404,
    );
  }
  const slice = readSlice(data, "pole", params.slug);
  if (!slice) return json({error: "Ce pôle n'existe pas."}, 404);
  const {formerSlugs, ...fr} = slice.fr;
  const en = {...slice.en};
  delete en.formerSlugs;
  return json({slug: params.slug, position: index + 1, path: `/poles/${params.slug}`, formerSlugs, fr, en});
}

function optionalPosition(body: Record<string, unknown>) {
  return body.position === undefined || body.position === null ? undefined : position(body);
}

async function createPoleRoute({request}: Context) {
  const body = await readJson(request);
  const created = await createPole(slicePatch(body), optionalPosition(body));
  return created.ok ? json({ok: true, slug: created.slug, warnings: created.warnings}) : json({error: created.error}, created.status);
}

async function patchPole({request, params}: Context) {
  const saved = await patchSection("pole", params.slug, slicePatch(await readJson(request)));
  return saved.ok
    ? json({ok: true, slug: saved.slug ?? params.slug, warnings: saved.warnings})
    : json({error: saved.error}, saved.status);
}

async function deletePoleRoute({params}: Context) {
  return reply(await deletePole(params.slug));
}

async function movePoleRoute({request, params}: Context) {
  return reply(await movePole(params.slug, {position: position(await readJson(request))}));
}

async function listDays() {
  const data = await documents();
  return json({
    days: data.fr.days.map((day, index) => ({number: index + 1, fr: day, en: data.en.days[index]})),
  });
}

async function createDayRoute({request}: Context) {
  const body = await readJson(request);
  const created = await createDay(slicePatch(body), optionalPosition(body));
  if (!created.ok) return json({error: created.error}, created.status);
  return json({ok: true, number: created.index + 1, warnings: created.warnings});
}

async function patchDay({request, params}: Context) {
  const saved = await patchSection("day", String(dayIndex(params)), slicePatch(await readJson(request)));
  return saved.ok ? json({ok: true, warnings: saved.warnings}) : json({error: saved.error}, saved.status);
}

async function deleteDayRoute({params}: Context) {
  return reply(await deleteDay(dayIndex(params)));
}

async function moveDayRoute({request, params}: Context) {
  return reply(await moveDay(dayIndex(params), {position: position(await readJson(request))}));
}

async function patchBlock({request, params}: Context) {
  const id = blockId(params.id);
  if (!id) return json({error: "Ce bloc n'existe pas."}, 404);
  const body = await readJson(request);
  if (typeof body.visible !== "boolean") return json({error: "Indiquez visible : true ou false."}, 400);
  return reply(await setBlockVisible(id, body.visible));
}

async function moveBlockRoute({request, params}: Context) {
  const id = blockId(params.id);
  if (!id) return json({error: "Ce bloc n'existe pas."}, 404);
  return reply(await moveBlock(id, {position: position(await readJson(request))}));
}

function photoView(photo: PhotoRow, usages: Map<string, string[]>) {
  return {
    id: photo.id,
    path: `/media/${photo.id}?v=${photo.updated_at.getTime()}`,
    usedIn: usages.get(photo.id) ?? [],
    altFr: photo.alt_fr,
    altEn: photo.alt_en,
    focusX: photo.focus_x,
    focusY: photo.focus_y,
  };
}

async function listPhotos() {
  const data = await documents();
  const usages = photoUsages(data.fr);
  return json({photos: data.photos.map((photo) => photoView(photo, usages))});
}

async function imageFrom(request: Request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) return {error: "Envoyez une photo JPG, PNG ou WebP dans le champ file."};
  return readImage(file);
}

async function uploadPhoto({request}: Context) {
  const image = await imageFrom(request);
  if ("error" in image) return json({error: image.error}, 400);
  const created = await addPhoto(image);
  return created.ok ? json({ok: true, id: created.id}) : json({error: created.error}, created.status);
}

async function replacePhotoRoute({request, params}: Context) {
  if (!isUuid(params.id)) return photoMissing();
  const image = await imageFrom(request);
  if ("error" in image) return json({error: image.error}, 400);
  return reply(await replacePhotoFile(params.id, image), {id: params.id});
}

async function patchPhoto({request, params}: Context) {
  if (!isUuid(params.id)) return photoMissing();
  const body = await readJson(request);
  const text = (value: unknown) => (typeof value === "string" ? value : undefined);
  const number = (value: unknown) => (typeof value === "number" ? value : undefined);
  return reply(
    await updatePhoto(params.id, {
      altFr: text(body.altFr),
      altEn: text(body.altEn),
      focusX: number(body.focusX),
      focusY: number(body.focusY),
    }),
  );
}

async function deletePhotoRoute({params}: Context) {
  if (!isUuid(params.id)) return photoMissing();
  return reply(await removePhoto(params.id));
}

function messageView(message: ContactMessage, full: boolean) {
  return {
    id: message.id,
    receivedAt: message.createdAt.toISOString(),
    read: message.readAt !== null,
    name: message.name,
    email: message.email,
    phone: message.phone,
    about: aboutLabel(message.about),
    message: full || message.message.length <= 280 ? message.message : `${message.message.slice(0, 280)}…`,
  };
}

async function listMessagesRoute({request}: Context) {
  const unreadOnly = new URL(request.url).searchParams.get("unread") === "1";
  const messages = await listMessages();
  return json({
    messages: messages.filter((message) => !unreadOnly || message.readAt === null).map((message) => messageView(message, false)),
  });
}

async function getMessageRoute({params}: Context) {
  if (!isUuid(params.id)) return messageMissing();
  const message = await getMessage(params.id);
  return message ? json(messageView(message, true)) : messageMissing();
}

async function readMessageRoute({params}: Context) {
  if (!isUuid(params.id)) return messageMissing();
  await markMessageRead(params.id);
  return json({ok: true});
}
