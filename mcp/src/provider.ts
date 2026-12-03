import {randomUUID} from "node:crypto";
import type {Response} from "express";
import type {OAuthRegisteredClientsStore} from "@modelcontextprotocol/sdk/server/auth/clients.js";
import {InvalidClientMetadataError, InvalidGrantError, InvalidTokenError} from "@modelcontextprotocol/sdk/server/auth/errors.js";
import type {AuthorizationParams, OAuthServerProvider} from "@modelcontextprotocol/sdk/server/auth/provider.js";
import type {AuthInfo} from "@modelcontextprotocol/sdk/server/auth/types.js";
import type {
  OAuthClientInformationFull,
  OAuthTokenRevocationRequest,
  OAuthTokens,
} from "@modelcontextprotocol/sdk/shared/auth.js";
import {config} from "./config.js";
import {pool, putTicket, readTicket, takeTicket} from "./db.js";
import {digest, randomToken} from "./tokens.js";

const requestTtl = 10 * 60;
const codeTtl = 5 * 60;
const accessTtl = 60 * 60;
const refreshTtl = 30 * 24 * 60 * 60;

export type PendingRequest = {
  clientId: string;
  clientName: string;
  redirectUri: string;
  codeChallenge: string;
  state?: string;
  resource?: string;
  issued?: string;
};

type CodeTicket = PendingRequest & {epoch: string};

export type GrantInfo = {grantId: string; epoch: string};

export function grantOf(auth: AuthInfo | undefined): GrantInfo {
  const extra = auth?.extra as Partial<GrantInfo> | undefined;
  if (!extra?.grantId || !extra.epoch) throw new InvalidTokenError("Connexion invalide");
  return {grantId: extra.grantId, epoch: extra.epoch};
}

export function loadRequest(requestId: string) {
  return readTicket<PendingRequest>("request", digest(requestId));
}

/** After the password check: consumes the request and returns the client's redirect with a single-use code. */
export async function completeAuthorization(requestId: string, epoch: string) {
  const pending = await takeTicket<PendingRequest>("request", digest(requestId));
  if (!pending || pending.issued) return pending?.issued ?? null;
  const code = randomToken();
  await putTicket("code", digest(code), {...pending, epoch} satisfies CodeTicket, codeTtl);
  const target = new URL(pending.redirectUri);
  target.searchParams.set("code", code);
  if (pending.state) target.searchParams.set("state", pending.state);
  // A second click on the form gets the same answer instead of an expired request.
  await putTicket("request", digest(requestId), {...pending, issued: target.href} satisfies PendingRequest, 60);
  return target.href;
}

export async function grantActive(grantId: string) {
  const result = await pool.query(
    "SELECT 1 FROM mcp_grants WHERE id = $1 AND revoked_at IS NULL AND refresh_expires_at > now()",
    [grantId],
  );
  return (result.rowCount ?? 0) > 0;
}

function allowedRedirect(uri: string) {
  const url = new URL(uri);
  if (url.protocol === "https:") return config.redirectHosts.includes(url.hostname);
  return url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

export async function revokeGrant(grantId: string) {
  await pool.query("UPDATE mcp_grants SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL", [grantId]);
}

const clientsStore: OAuthRegisteredClientsStore = {
  async getClient(clientId) {
    const result = await pool.query<{info: OAuthClientInformationFull}>("SELECT info FROM mcp_clients WHERE client_id = $1", [
      clientId,
    ]);
    return result.rows[0]?.info;
  },
  async registerClient(client) {
    const full = client as OAuthClientInformationFull;
    if (!full.redirect_uris.every((uri) => allowedRedirect(String(uri)))) {
      throw new InvalidClientMetadataError("Seuls Claude et les applications locales peuvent se connecter à ce serveur.");
    }
    await pool.query("INSERT INTO mcp_clients (client_id, name, info) VALUES ($1, $2, $3::jsonb)", [
      full.client_id,
      (full.client_name ?? "").slice(0, 200),
      JSON.stringify(full),
    ]);
    return full;
  },
};

function tokens(access: string, refresh: string): OAuthTokens {
  return {
    access_token: access,
    token_type: "Bearer",
    expires_in: accessTtl,
    refresh_token: refresh,
    scope: config.scope,
  };
}

export const provider: OAuthServerProvider = {
  get clientsStore() {
    return clientsStore;
  },

  async authorize(client: OAuthClientInformationFull, params: AuthorizationParams, res: Response) {
    const requestId = randomToken(24);
    const pending: PendingRequest = {
      clientId: client.client_id,
      clientName: client.client_name ?? "",
      redirectUri: params.redirectUri,
      codeChallenge: params.codeChallenge,
      state: params.state,
      resource: params.resource?.href,
    };
    await putTicket("request", digest(requestId), pending, requestTtl);
    res.redirect(302, `${config.publicUrl}/connexion?demande=${encodeURIComponent(requestId)}`);
  },

  async challengeForAuthorizationCode(client, authorizationCode) {
    const ticket = await readTicket<CodeTicket>("code", digest(authorizationCode));
    if (!ticket || ticket.clientId !== client.client_id) throw new InvalidGrantError("Code invalide ou expiré");
    return ticket.codeChallenge;
  },

  async exchangeAuthorizationCode(client, authorizationCode, _codeVerifier, redirectUri) {
    const ticket = await takeTicket<CodeTicket>("code", digest(authorizationCode));
    if (!ticket || ticket.clientId !== client.client_id) throw new InvalidGrantError("Code invalide ou déjà utilisé");
    if (redirectUri && redirectUri !== ticket.redirectUri) throw new InvalidGrantError("redirect_uri différente");
    const access = randomToken();
    const refresh = randomToken();
    await pool.query(
      `INSERT INTO mcp_grants (id, client_id, scopes, resource, epoch, access_hash, access_expires_at, refresh_hash, refresh_expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, now() + make_interval(secs => $7), $8, now() + make_interval(secs => $9))`,
      [
        randomUUID(),
        client.client_id,
        [config.scope],
        ticket.resource ?? "",
        ticket.epoch,
        digest(access),
        accessTtl,
        digest(refresh),
        refreshTtl,
      ],
    );
    return tokens(access, refresh);
  },

  async exchangeRefreshToken(client, refreshToken) {
    const access = randomToken();
    const refresh = randomToken();
    const updated = await pool.query(
      `UPDATE mcp_grants
       SET access_hash = $3, access_expires_at = now() + make_interval(secs => $4),
           refresh_hash = $5, refresh_expires_at = now() + make_interval(secs => $6)
       WHERE refresh_hash = $1 AND client_id = $2 AND revoked_at IS NULL AND refresh_expires_at > now()`,
      [digest(refreshToken), client.client_id, digest(access), accessTtl, digest(refresh), refreshTtl],
    );
    if (updated.rowCount === 0) throw new InvalidGrantError("Connexion retirée ou expirée");
    return tokens(access, refresh);
  },

  async verifyAccessToken(token) {
    const result = await pool.query<{
      id: string;
      client_id: string;
      scopes: string[];
      resource: string;
      epoch: string;
      expires_at: number;
      stale: boolean;
    }>(
      `SELECT id, client_id, scopes, resource, epoch, extract(epoch from access_expires_at)::int AS expires_at,
              (last_used_at IS NULL OR last_used_at < now() - interval '1 minute') AS stale
       FROM mcp_grants
       WHERE access_hash = $1 AND revoked_at IS NULL AND access_expires_at > now()`,
      [digest(token)],
    );
    const grant = result.rows[0];
    if (!grant) throw new InvalidTokenError("Jeton invalide, expiré ou retiré");
    if (grant.stale) await pool.query("UPDATE mcp_grants SET last_used_at = now() WHERE id = $1", [grant.id]);
    return {
      token,
      clientId: grant.client_id,
      scopes: grant.scopes,
      expiresAt: grant.expires_at,
      resource: grant.resource ? new URL(grant.resource) : undefined,
      extra: {grantId: grant.id, epoch: grant.epoch} satisfies GrantInfo,
    };
  },

  async revokeToken(client: OAuthClientInformationFull, request: OAuthTokenRevocationRequest) {
    const hash = digest(request.token);
    await pool.query(
      `UPDATE mcp_grants SET revoked_at = now()
       WHERE client_id = $1 AND revoked_at IS NULL AND (access_hash = $2 OR refresh_hash = $2)`,
      [client.client_id, hash],
    );
  },
};
