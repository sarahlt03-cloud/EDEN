"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { createServerSupabase } from "@/lib/supabase/server";
import { t } from "@/lib/translations";

export async function logout() {
  const locale = await getLocale();
  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Sign-out failed", error);
    throw new Error(t(locale, "shell.logoutError"));
  }

  revalidatePath("/", "layout");
  redirect("/login");
}
