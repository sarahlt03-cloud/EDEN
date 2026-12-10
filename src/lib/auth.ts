import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { getLocale } from "@/lib/locale";
import { createServerSupabase } from "@/lib/supabase/server";
import { t } from "@/lib/translations";

type AppProfile = {
  id: string;
  club_id: string | null;
  role: "superadmin" | "administrador" | "empleado";
  full_name: string;
  username: string | null;
  active: boolean;
};

type ClubSummary = {
  id: string;
  name: string;
  status: "activo" | "suspendido";
};

type ServerSupabase = Awaited<ReturnType<typeof createServerSupabase>>;

export type AppContext = {
  supabase: ServerSupabase;
  user: User;
  profile: AppProfile;
  club: ClubSummary | null;
};

export const getAppContext = cache(async (): Promise<AppContext> => {
  const locale = await getLocale();
  const supabase = await createServerSupabase();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  if (authError) {
    console.error("Session validation failed", authError);
    throw new Error(t(locale, "auth.sessionError"));
  }
  const accessExpiresAt = user.app_metadata?.access_expires_at;
  if (accessExpiresAt && Date.parse(accessExpiresAt) < Date.now()) {
    redirect("/acceso-suspendido");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, club_id, role, full_name, username, active")
    .eq("id", user.id)
    .single();

  if (profileError) {
    console.error("Profile load failed", profileError);
    throw new Error(t(locale, "auth.profileError"));
  }
  if (!profile) redirect("/acceso-suspendido");
  if (!profile.active) redirect("/acceso-suspendido");

  if (profile.role === "superadmin") {
    return { supabase, user, profile, club: null };
  }
  if (!profile.club_id) redirect("/acceso-suspendido");

  const { data: club, error: clubError } = await supabase
    .from("clubs")
    .select("id, name, status")
    .eq("id", profile.club_id)
    .maybeSingle();

  if (clubError) {
    console.error("Club status check failed", clubError);
    throw new Error(t(locale, "auth.clubError"));
  }
  if (!club || club.status !== "activo") redirect("/acceso-suspendido");

  return { supabase, user, profile, club };
});

export async function requireClubContext() {
  const context = await getAppContext();
  if (context.profile.role === "superadmin") redirect("/superadmin");
  if (!context.club) redirect("/acceso-suspendido");
  return { ...context, club: context.club };
}

export async function requireManagerContext() {
  const context = await requireClubContext();
  if (context.profile.role !== "administrador") redirect("/dashboard");
  return context;
}

export async function requireSuperadminContext() {
  const context = await getAppContext();
  if (context.profile.role !== "superadmin") redirect("/dashboard");
  return context;
}
