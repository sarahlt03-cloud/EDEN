"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { t, type Locale } from "@/lib/translations";

export type LoginState = {
  error?: string;
};

async function rejectSignedInSession(
  supabase: Awaited<ReturnType<typeof createServerSupabase>>,
  locale: Locale,
  message: string,
): Promise<LoginState> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Rejected login session could not be cleared", error);
    return { error: t(locale, "error.clearSession") };
  }
  return { error: message };
}

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const locale = await getLocale();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username) || !password) {
    return { error: t(locale, "error.invalidCredentials") };
  }
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return { error: t(locale, "error.setup") };
  }

  const admin = createAdminSupabase();
  const { data: profile, error: profileLookupError } = await admin
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (profileLookupError) {
    console.error("Username lookup failed", profileLookupError);
    return { error: t(locale, "error.validation") };
  }
  if (!profile) return { error: t(locale, "error.invalidCredentials") };

  const {
    data: { user },
    error: userLookupError,
  } = await admin.auth.admin.getUserById(profile.id);

  if (userLookupError || !user?.email) {
    if (userLookupError) console.error("Auth user lookup failed", userLookupError);
    return { error: t(locale, "error.invalidCredentials") };
  }

  const accessExpiresAt = user.app_metadata?.access_expires_at;
  if (accessExpiresAt && Date.parse(accessExpiresAt) < Date.now()) {
    return { error: t(locale, "error.invalidCredentials") };
  }

  const supabase = await createServerSupabase();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password,
  });

  if (signInError) {
    console.error("Password sign-in failed", signInError);
    return { error: t(locale, "error.invalidCredentials") };
  }

  const { data: signedInProfile, error: signedInProfileError } = await supabase
    .from("profiles")
    .select("role, active, club_id")
    .eq("id", user.id)
    .single();

  if (signedInProfileError) {
    console.error("Signed-in profile lookup failed", signedInProfileError);
    return rejectSignedInSession(
      supabase,
      locale,
      t(locale, "error.validation"),
    );
  }

  if (!signedInProfile.active) {
    return rejectSignedInSession(supabase, locale, t(locale, "error.accountDisabled"));
  }

  if (signedInProfile.role !== "superadmin") {
    if (!signedInProfile.club_id) {
      return rejectSignedInSession(
        supabase,
        locale,
        t(locale, "error.missingClub"),
      );
    }

    const { data: club, error: clubError } = await supabase
      .from("clubs")
      .select("id")
      .eq("id", signedInProfile.club_id)
      .maybeSingle();

    if (clubError) {
      console.error("Club access check failed", clubError);
      return rejectSignedInSession(
        supabase,
        locale,
        t(locale, "error.subscription"),
      );
    }
    if (!club) {
      return rejectSignedInSession(
        supabase,
        locale,
        t(locale, "error.suspended"),
      );
    }
  }

  revalidatePath("/", "layout");
  redirect(signedInProfile.role === "superadmin" ? "/superadmin" : "/dashboard");
}
