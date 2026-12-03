import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import type {NextFunction, Request, Response} from "express";
import {api, ApiError, UserError} from "./api.js";
import {config} from "./config.js";
import {putTicket, readTicket, takeTicket} from "./db.js";
import {escape, page, pageHeaders} from "./page.js";
import {grantActive, type GrantInfo} from "./provider.js";
import {digest, randomToken} from "./tokens.js";

const linkTtl = 60 * 60;

type UploadTicket = GrantInfo & {uploadId: string; replace: string | null};
export type UploadStatus = {grantId: string; state: "waiting" | "done" | "failed"; photoId?: string; message?: string};

export class FileError extends UserError {}

export function sniff(bytes: Buffer) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return {mime: "image/jpeg", ext: "jpg"};
  if (bytes.length >= 8 && bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return {mime: "image/png", ext: "png"};
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") {
    return {mime: "image/webp", ext: "webp"};
  }
  return null;
}

/** Sends a photo to the site's album, as a new photo or as the new file of an existing one. */
export async function storePhoto(grant: GrantInfo, bytes: Buffer, replace: string | null) {
  const kind = sniff(bytes);
  if (!kind) throw new FileError("Ce fichier n'est pas une photo JPG, PNG ou WebP.");
  if (bytes.length > config.maxUploadBytes) throw new FileError("Cette photo dépasse 8 Mo.");
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(bytes)], {type: kind.mime}), `photo.${kind.ext}`);
  const result = replace
    ? await api<{id: string}>(grant, "PUT", `photos/${encodeURIComponent(replace)}/file`, form)
    : await api<{id: string}>(grant, "POST", "photos", form);
  return result.id;
}

export async function createUploadLink(grant: GrantInfo, replace: string | null) {
  const token = randomToken();
  const uploadId = randomToken(12);
  await putTicket("upload", digest(token), {...grant, uploadId, replace} satisfies UploadTicket, linkTtl);
  await putTicket("upload-status", uploadId, {grantId: grant.grantId, state: "waiting"} satisfies UploadStatus, linkTtl * 2);
  return {url: `${config.publicUrl}/televersement/${token}`, uploadId};
}

export function uploadStatus(uploadId: string) {
  return readTicket<UploadStatus>("upload-status", uploadId);
}

const uploadScript = `
const form = document.getElementById("upload");
const input = document.getElementById("file");
const bar = document.getElementById("bar");
const status = document.getElementById("status");
const preview = document.getElementById("preview");
input.addEventListener("change", () => {
  const file = input.files[0];
  preview.hidden = !file;
  if (file) preview.src = URL.createObjectURL(file);
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const file = input.files[0];
  if (!file) { status.textContent = "Choisissez une photo."; return; }
  const button = form.querySelector("button");
  button.disabled = true;
  bar.hidden = false;
  status.textContent = "Envoi en cours…";
  const request = new XMLHttpRequest();
  request.open("POST", location.pathname);
  request.setRequestHeader("Content-Type", file.type || "application/octet-stream");
  request.upload.onprogress = (e) => { if (e.lengthComputable) bar.value = e.loaded / e.total; };
  request.onload = () => {
    let reply = {};
    try { reply = JSON.parse(request.responseText); } catch {}
    status.textContent = reply.message || "L'envoi n'a pas abouti. Réessayez.";
    if (request.status === 200) { form.hidden = true; bar.value = 1; } else { button.disabled = false; }
  };
  request.onerror = () => { status.textContent = "La connexion a été coupée. Réessayez."; button.disabled = false; };
  request.send(file);
});`;

async function liveTicket(token: string) {
  const ticket = await readTicket<UploadTicket>("upload", digest(token));
  return ticket && (await grantActive(ticket.grantId)) ? ticket : null;
}

/** Refuses a dead link before the body is read, so nobody can make the server buffer 8 MB for nothing. */
export async function uploadGate(req: Request, res: Response, next: NextFunction) {
  if (await liveTicket(String(req.params.token))) return next();
  res.status(410).set("Cache-Control", "no-store").json({message: "Ce lien a déjà servi ou n'est plus valable."});
}

export async function showUploadPage(req: Request, res: Response) {
  const ticket = await liveTicket(String(req.params.token));
  if (!ticket) {
    res
      .status(410)
      .set(pageHeaders())
      .send(page("Lien expiré", "<h1>Lien expiré</h1><p>Ce lien a déjà servi ou n'est plus valable. Demandez-en un nouveau à votre assistant.</p>"));
    return;
  }
  const nonce = randomToken(16);
  const what = ticket.replace
    ? "La photo choisie remplacera l'ancienne partout où elle est utilisée sur le site."
    : "La photo rejoindra l'album du site. Votre assistant pourra ensuite la placer.";
  res.set(pageHeaders(nonce)).send(
    page(
      "Envoyer une photo",
      `<h1>Envoyer une photo</h1>
<p>${escape(what)}</p>
<form id="upload">
  <label for="file">Photo JPG, PNG ou WebP, 8 Mo au plus</label>
  <input id="file" type="file" accept="image/jpeg,image/png,image/webp" required>
  <img id="preview" alt="" hidden>
  <button type="submit">Envoyer la photo</button>
</form>
<progress id="bar" max="1" value="0" hidden></progress>
<p id="status" role="status" aria-live="polite"></p>
<p class="note">Ce lien ne sert qu'une fois et expire au bout d'une heure.</p>`,
      uploadScript,
      nonce,
    ),
  );
}

export async function receiveUpload(req: Request, res: Response) {
  const key = digest(String(req.params.token));
  const reply = (status: number, message: string) => res.status(status).set("Cache-Control", "no-store").json({message});
  const bytes = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  if (!sniff(bytes)) return reply(400, "Ce fichier n'est pas une photo JPG, PNG ou WebP.");
  const ticket = await takeTicket<UploadTicket>("upload", key);
  if (!ticket || !(await grantActive(ticket.grantId))) return reply(410, "Ce lien a déjà servi ou n'est plus valable.");
  const grant = {grantId: ticket.grantId, epoch: ticket.epoch};
  try {
    const photoId = await storePhoto(grant, bytes, ticket.replace);
    await putTicket("upload-status", ticket.uploadId, {grantId: grant.grantId, state: "done", photoId} satisfies UploadStatus, linkTtl * 2);
    return reply(200, "C'est envoyé. Vous pouvez fermer cette page et revenir à votre assistant.");
  } catch (error) {
    const message = error instanceof ApiError || error instanceof UserError ? error.message : "L'envoi n'a pas abouti.";
    await putTicket("upload", key, ticket, linkTtl);
    await putTicket("upload-status", ticket.uploadId, {grantId: grant.grantId, state: "failed", message} satisfies UploadStatus, linkTtl * 2);
    return reply(502, `${message} Réessayez.`);
  }
}

const blocked = new net.BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blocked.addSubnet(address, prefix, "ipv4");
}
for (const [address, prefix] of [
  ["::", 128],
  ["::1", 128],
  ["64:ff9b::", 96],
  ["2001:db8::", 32],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  blocked.addSubnet(address, prefix, "ipv6");
}

function isPublic(address: string) {
  const family = net.isIP(address);
  if (family === 0) return false;
  return !blocked.check(address, family === 6 ? "ipv6" : "ipv4");
}

// Checking the address inside the lookup used for the connection itself closes the DNS rebinding gap.
const publicLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, {all: true, family: options.family}, (error, addresses) => {
    if (error) return callback(error, "", 0);
    if (addresses.length === 0 || !addresses.every((entry) => isPublic(entry.address))) {
      return callback(Object.assign(new Error("Adresse non publique refusée."), {code: "EPRIVATE"}), "", 0);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

function directLink(url: URL) {
  if (url.hostname === "drive.google.com") {
    const id = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ?? url.searchParams.get("id");
    if (id) return new URL(`https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`);
  }
  if (url.hostname.endsWith("dropbox.com")) {
    const direct = new URL(url);
    direct.searchParams.delete("dl");
    direct.searchParams.set("raw", "1");
    return direct;
  }
  return url;
}

function get(url: URL, signal: AbortSignal): Promise<http.IncomingMessage> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const request = client.get(
      url,
      {lookup: publicLookup, timeout: 20_000, signal, headers: {"User-Agent": "SoleaMCP/1.0", Accept: "image/*"}},
      resolve,
    );
    request.on("timeout", () => request.destroy(new FileError("Le lien met trop de temps à répondre.")));
    request.on("error", reject);
  });
}

async function readLimited(response: http.IncomingMessage) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of response) {
    size += (chunk as Buffer).length;
    if (size > config.maxUploadBytes) {
      response.destroy();
      throw new FileError("Cette photo dépasse 8 Mo.");
    }
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks);
}

/** Downloads a public image, refusing private addresses at every hop and anything over 8 MB. */
export async function downloadImage(link: string) {
  const signal = AbortSignal.timeout(60_000);
  try {
    return await download(link, signal);
  } catch (error) {
    if (signal.aborted) throw new FileError("Le lien met trop de temps à répondre.");
    throw error;
  }
}

async function download(link: string, signal: AbortSignal) {
  let url: URL;
  try {
    url = directLink(new URL(link));
  } catch {
    throw new FileError("Ce lien n'est pas une adresse web valide.");
  }
  for (let hop = 0; hop < 5; hop += 1) {
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new FileError("Seuls les liens http et https sont acceptés.");
    if (url.username || url.password) throw new FileError("Les liens avec identifiants sont refusés.");
    const host = url.hostname.replace(/^\[|\]$/g, "");
    if (net.isIP(host) && !isPublic(host)) throw new FileError("Adresse non publique refusée.");
    let response: http.IncomingMessage;
    try {
      response = await get(url, signal);
    } catch (error) {
      throw error instanceof FileError ? error : new FileError(`Le lien est injoignable : ${(error as Error).message}`);
    }
    const status = response.statusCode ?? 0;
    if (status >= 300 && status < 400 && response.headers.location) {
      response.resume();
      url = new URL(response.headers.location, url);
      continue;
    }
    if (status !== 200) {
      response.resume();
      throw new FileError(`Le lien a répondu ${status}. Vérifiez qu'il est public.`);
    }
    const bytes = await readLimited(response);
    if (!sniff(bytes)) {
      throw new FileError("Le lien ne mène pas directement à une photo JPG, PNG ou WebP. Vérifiez qu'il est public et direct.");
    }
    return bytes;
  }
  throw new FileError("Trop de redirections.");
}
