"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getLocale } from "@/lib/locale";
import { isLocale, t } from "@/lib/translations";

export async function setLanguage(formData: FormData) {
  const locale = await getLocale();
  const value = String(formData.get("locale") ?? "");
  if (!isLocale(value)) throw new Error(t(locale, "language.invalid"));

  (await cookies()).set("eden-locale", value, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  revalidatePath("/", "layout");
}
