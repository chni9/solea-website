import {createHmac, timingSafeEqual} from "crypto";

export type ServiceAudience = "solea-login" | "solea-admin";

export type ServiceClaims = {aud: ServiceAudience; exp: number; epoch?: string};

function secret() {
  const value = process.env.MCP_API_SECRET;
  return value && value.length >= 32 ? value : null;
}

export function apiEnabled() {
  return secret() !== null;
}

export function readServiceToken(header: string | null, audience: ServiceAudience): ServiceClaims | null {
  const key = secret();
  if (!key || !header?.startsWith("Bearer ")) return null;
  const [body, sig] = header.slice("Bearer ".length).split(".");
  if (!body || !sig) return null;
  const expected = Buffer.from(createHmac("sha256", key).update(body).digest("base64url"));
  const actual = Buffer.from(sig);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const claims = JSON.parse(Buffer.from(body, "base64url").toString()) as Partial<ServiceClaims>;
    if (claims.aud !== audience || typeof claims.exp !== "number" || claims.exp < Date.now()) return null;
    return {aud: claims.aud, exp: claims.exp, epoch: typeof claims.epoch === "string" ? claims.epoch : undefined};
  } catch {
    return null;
  }
}
