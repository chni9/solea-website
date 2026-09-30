import {createHmac, timingSafeEqual} from "crypto";
import {cookies} from "next/headers";

export const sessionCookie = "solea_session";
const maxAge = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET manquant");
  return value;
}

export function signSession() {
  const exp = Date.now() + maxAge * 1000;
  const body = Buffer.from(JSON.stringify({exp})).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function readSessionValue(value: string | undefined) {
  if (!value) return false;
  const [body, sig] = value.split(".");
  if (!body || !sig) return false;
  const expected = createHmac("sha256", secret()).update(body).digest("base64url");
  const actualBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (actualBuf.length !== expectedBuf.length) return false;
  if (!timingSafeEqual(actualBuf, expectedBuf)) return false;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as {exp?: number};
    return typeof payload.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export async function hasSession() {
  const store = await cookies();
  return readSessionValue(store.get(sessionCookie)?.value);
}

export async function requireSession() {
  const {redirect} = await import("next/navigation");
  if (!(await hasSession())) redirect("/admin/login");
}

export async function writeSession() {
  const store = await cookies();
  store.set(sessionCookie, signSession(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(sessionCookie);
}
