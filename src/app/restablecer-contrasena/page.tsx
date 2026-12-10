import { cookies } from "next/headers";
import { getLocale } from "@/lib/locale";
import { createServerSupabase } from "@/lib/supabase/server";
import { ResetPasswordForm } from "./form";

export default async function ResetPasswordPage() {
  const locale = await getLocale();
  const supabase = await createServerSupabase();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  const cookieStore = await cookies();

  if (
    error &&
    error.code !== "AuthSessionMissingError"
  ) {
    console.error("Password reset page session check failed", error);
  }

  return (
    <ResetPasswordForm
      locale={locale}
      hasRecoverySession={
        Boolean(user) &&
        cookieStore.get("eden-password-recovery")?.value === "1"
      }
    />
  );
}
