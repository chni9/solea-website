import type {Request, Response} from "express";
import {checkPassword} from "./api.js";
import {escape, page, pageHeaders} from "./page.js";
import {completeAuthorization, loadRequest, type PendingRequest} from "./provider.js";

function expired(res: Response) {
  res
    .status(400)
    .set(pageHeaders())
    .send(
      page(
        "Demande expirée",
        "<h1>Demande expirée</h1><p>Cette demande d'autorisation n'est plus valable. Relancez la connexion depuis votre assistant.</p>",
      ),
    );
}

function form(res: Response, requestId: string, pending: PendingRequest, error = "") {
  const client = pending.clientName.trim() || "Un assistant IA";
  const host = new URL(pending.redirectUri).host;
  res
    .status(error ? 400 : 200)
    .set(pageHeaders())
    .send(
      page(
        "Autoriser votre assistant",
        `<h1>Autoriser votre assistant</h1>
<p class="client"><strong>${escape(client)}</strong> (${escape(host)}) demande à modifier le site Soléa en votre nom.</p>
${error ? `<p class="error" role="alert">${escape(error)}</p>` : ""}
<form method="post" action="/connexion">
  <input type="hidden" name="demande" value="${escape(requestId)}">
  <label for="password">Mot de passe de l'administration</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
  <button type="submit">Se connecter et autoriser</button>
</form>
<p class="note">C'est le mot de passe de la page /admin du site. Vous pourrez retirer cet accès à tout moment dans l'administration, page Assistant IA.</p>`,
      ),
    );
}

function authorized(res: Response) {
  res
    .set(pageHeaders())
    .send(page("Accès autorisé", "<h1>Accès autorisé</h1><p>Vous pouvez fermer cette page et revenir à votre assistant.</p>"));
}

export async function showLogin(req: Request, res: Response) {
  const requestId = typeof req.query.demande === "string" ? req.query.demande : "";
  const pending = requestId ? await loadRequest(requestId) : null;
  if (!pending) return expired(res);
  if (pending.issued) return authorized(res);
  form(res, requestId, pending);
}

export async function submitLogin(req: Request, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const requestId = typeof body.demande === "string" ? body.demande : "";
  const password = typeof body.password === "string" ? body.password : "";
  const pending = requestId ? await loadRequest(requestId) : null;
  if (!pending) return expired(res);
  if (pending.issued) return res.set("Cache-Control", "no-store").redirect(303, pending.issued);
  if (!password) return form(res, requestId, pending, "Indiquez le mot de passe.");
  const checked = await checkPassword(password, req.ip);
  if ("error" in checked) return form(res, requestId, pending, checked.error);
  const target = await completeAuthorization(requestId, checked.epoch);
  if (!target) return expired(res);
  res.set("Cache-Control", "no-store").redirect(303, target);
}
