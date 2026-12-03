import {createHash, createHmac, randomBytes} from "node:crypto";
import {config} from "./config.js";

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export type ServiceAudience = "solea-login" | "solea-admin";

export function serviceToken(audience: ServiceAudience, epoch?: string) {
  const body = Buffer.from(JSON.stringify({aud: audience, exp: Date.now() + 60_000, epoch})).toString("base64url");
  const sig = createHmac("sha256", config.apiSecret).update(body).digest("base64url");
  return `${body}.${sig}`;
}
