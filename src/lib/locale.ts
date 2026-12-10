import "server-only";

import { cookies } from "next/headers";
import { isLocale, type Locale } from "@/lib/translations";

export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get("eden-locale")?.value;
  return value && isLocale(value) ? value : "en";
}
