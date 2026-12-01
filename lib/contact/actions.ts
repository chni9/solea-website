"use server";

import {revalidatePath} from "next/cache";
import {insertMessage, isContactAbout} from "./store";

export type ContactResult = {ok: true} | {ok: false; error: "invalid" | "failed"};

export async function submitContact(formData: FormData): Promise<ContactResult> {
  if (String(formData.get("website") ?? "").trim()) return {ok: true};

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const about = String(formData.get("about") ?? "");
  const message = String(formData.get("message") ?? "").trim();

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return {ok: false, error: "invalid"};
  if (phone.replace(/\D/g, "").length < 8) return {ok: false, error: "invalid"};
  if (!isContactAbout(about)) return {ok: false, error: "invalid"};

  try {
    await insertMessage({name, email, phone, about, message});
    revalidatePath("/admin", "layout");
    return {ok: true};
  } catch (error) {
    console.error(error);
    return {ok: false, error: "failed"};
  }
}
