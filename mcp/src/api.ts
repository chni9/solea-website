import {config} from "./config.js";
import {revokeGrant, type GrantInfo} from "./provider.js";
import {serviceToken} from "./tokens.js";

/** An error the assistant can fix by changing its request: its message goes back to the model as is. */
export class UserError extends Error {}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

type Body = Record<string, unknown> | FormData | undefined;

async function send(path: string, init: RequestInit) {
  try {
    return await fetch(`${config.apiUrl}/api/admin/${path}`, {...init, signal: AbortSignal.timeout(30_000)});
  } catch {
    throw new ApiError("Le site ne répond pas. Réessayez dans un instant.", 503);
  }
}

async function payload(response: Response) {
  return (await response.json().catch(() => ({}))) as Record<string, unknown>;
}

/** Calls the site's admin API as the connected administrator. */
export async function api<T = Record<string, unknown>>(grant: GrantInfo, method: string, path: string, body?: Body): Promise<T> {
  const headers: Record<string, string> = {Authorization: `Bearer ${serviceToken("solea-admin", grant.epoch)}`};
  if (body && !(body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await send(path, {
    method,
    headers,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = await payload(response);
  if (!response.ok) {
    if (data.code === "password_changed") await revokeGrant(grant.grantId);
    throw new ApiError(typeof data.error === "string" ? data.error : `Le site a répondu ${response.status}.`, response.status);
  }
  return data as T;
}

export type LoginResult = {epoch: string} | {error: string};

export async function checkPassword(password: string, clientIp: string | undefined): Promise<LoginResult> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${serviceToken("solea-login")}`,
    "Content-Type": "application/json",
  };
  if (clientIp) headers["X-Forwarded-For"] = clientIp;
  let response: Response;
  try {
    response = await send("login", {method: "POST", headers, body: JSON.stringify({password})});
  } catch (error) {
    return {error: error instanceof ApiError ? error.message : "Le site ne répond pas."};
  }
  const data = await payload(response);
  if (response.ok && typeof data.epoch === "string") return {epoch: data.epoch};
  return {error: typeof data.error === "string" ? data.error : "La connexion n'a pas abouti. Réessayez."};
}
