"use server";

import { revalidatePath } from "next/cache";
import { requireSuperadminContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { t } from "@/lib/translations";

export type ClubFormState = {
  error?: string;
  success?: string;
};

export async function createClubAccount(
  _previousState: ClubFormState,
  formData: FormData,
): Promise<ClubFormState> {
  const locale = await getLocale();
  await requireSuperadminContext();

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2 || name.length > 120) {
    return { error: t(locale, "superadmin.invalidName") };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    return { error: t(locale, "superadmin.invalidSlug") };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: t(locale, "superadmin.invalidEmail") };
  }
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) {
    return { error: t(locale, "superadmin.invalidUsername") };
  }
  if (password.length < 12 || password.length > 128) {
    return { error: t(locale, "superadmin.invalidPassword") };
  }
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return { error: t(locale, "error.setup") };
  }

  const admin = createAdminSupabase();
  const { data: club, error: clubError } = await admin
    .from("clubs")
    .insert({ name, slug, email })
    .select("id")
    .single();

  if (clubError || !club) {
    console.error("Club creation failed", clubError);
    return { error: t(locale, "superadmin.createClubError") };
  }

  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: name, username },
  });

  if (authError || !authData.user) {
    if (authError) console.error("Club auth user creation failed", authError);
    const { error: cleanupError } = await admin.from("clubs").delete().eq("id", club.id);
    if (cleanupError) {
      console.error("Club cleanup after failed auth creation failed", cleanupError);
      throw new Error(
        t(locale, "superadmin.cleanupError"),
      );
    }
    return { error: t(locale, "superadmin.createAccountError") };
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      club_id: club.id,
      role: "administrador",
      full_name: name,
      username,
      active: true,
    })
    .eq("id", authData.user.id);

  if (profileError) {
    console.error("Club profile assignment failed", profileError);
    const { error: deleteUserError } = await admin.auth.admin.deleteUser(authData.user.id);
    const { error: deleteClubError } = await admin.from("clubs").delete().eq("id", club.id);
    if (deleteUserError || deleteClubError) {
      console.error("Club cleanup after failed profile assignment failed", {
        deleteUserError,
        deleteClubError,
      });
      throw new Error(t(locale, "superadmin.profileCleanupError"));
    }
    return { error: t(locale, "superadmin.assignAccountError") };
  }

  revalidatePath("/superadmin");
  return {
    success: t(locale, "superadmin.createSuccess", { club: name, username }),
  };
}

export async function changeClubStatus(formData: FormData) {
  const locale = await getLocale();
  const { supabase } = await requireSuperadminContext();
  const clubId = String(formData.get("club_id") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(clubId)) {
    throw new Error(t(locale, "superadmin.invalidClubId"));
  }
  if (status !== "activo" && status !== "suspendido") {
    throw new Error(t(locale, "superadmin.invalidStatus"));
  }

  const { data, error } = await supabase
    .from("clubs")
    .update({ status })
    .eq("id", clubId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Club status update failed", error);
    throw new Error(t(locale, "superadmin.statusError"));
  }
  if (!data) throw new Error(t(locale, "superadmin.notFound"));

  revalidatePath("/superadmin");
}
