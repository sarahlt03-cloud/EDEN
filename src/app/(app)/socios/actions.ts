"use server";

import { revalidatePath } from "next/cache";
import { requireClubContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/translations";

export type MemberFormState = {
  error?: string;
  success?: string;
};

export async function createMember(
  _previousState: MemberFormState,
  formData: FormData,
): Promise<MemberFormState> {
  const locale = await getLocale();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const memberNumber = String(formData.get("member_number") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return { error: t(locale, "members.invalidName") };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: t(locale, "members.invalidEmail") };
  }
  if (memberNumber.length > 40 || phone.length > 40 || notes.length > 1000) {
    return { error: t(locale, "members.invalidLength") };
  }

  const { supabase, profile } = await requireClubContext();
  if (!profile.club_id) {
    return { error: t(locale, "members.unassignedClub") };
  }

  const { error } = await supabase.from("members").insert({
    club_id: profile.club_id,
    full_name: fullName,
    email: email || null,
    phone: phone || null,
    member_number: memberNumber || null,
    notes: notes || null,
  });

  if (error) {
    console.error("Member creation failed", error);
    return { error: t(locale, "members.saveError") };
  }

  revalidatePath("/socios");
  revalidatePath("/dashboard");
  return { success: t(locale, "members.saveSuccess", { name: fullName }) };
}
