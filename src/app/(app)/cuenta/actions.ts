"use server";

import { revalidatePath } from "next/cache";
import { getAppContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/translations";

export type PasswordFormState = {
  error?: string;
  success?: string;
};

export async function changePassword(
  _previousState: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const locale = await getLocale();
  const { supabase, user } = await getAppContext();
  const currentPassword = String(formData.get("current_password") ?? "");
  const newPassword = String(formData.get("new_password") ?? "");
  const confirmation = String(formData.get("confirm_password") ?? "");

  if (!user.email) {
    return { error: t(locale, "account.emailMissing") };
  }
  if (newPassword.length < 12 || newPassword.length > 128) {
    return { error: t(locale, "account.passwordTooShort") };
  }
  if (newPassword !== confirmation) {
    return { error: t(locale, "account.passwordMismatch") };
  }

  const { error: reauthenticationError } =
    await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

  if (reauthenticationError) {
    return { error: t(locale, "account.passwordError") };
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    console.error("Password update failed", error);
    return { error: t(locale, "account.passwordError") };
  }

  revalidatePath("/cuenta");
  return { success: t(locale, "account.passwordSuccess") };
}
